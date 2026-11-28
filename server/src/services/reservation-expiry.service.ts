
import mongoose from "mongoose";
import Order from "../models/Order.js";
import { restoreStock } from "./inventory.service.js";

export const expireReservations = async () => {
  const expiredOrders = await Order.find({
    paymentMethod: "ONLINE",
    paymentStatus: "pending",
    orderStatus: "Pending",
    stockRestored: false,
    reservationExpiresAt: { $lte: new Date() }
  }).select("_id");

  for (const item of expiredOrders) {
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const order = await Order.findOneAndUpdate(
          {
            _id: item._id,
            paymentStatus: "pending",
            orderStatus: "Pending",
            stockRestored: false,
            reservationExpiresAt: { $lte: new Date() }
          },
          {
            $set: {
              orderStatus: "Cancelled",
              stockRestored: true
            }
          },
          {
            new: true,
            session
          }
        );

        if (!order) return;

        await restoreStock(
          order.items.map(orderItem => ({
            productId: orderItem.product.toString(),
            quantity: orderItem.quantity
          })),
          session
        );
      });
    } finally {
      await session.endSession();
    }
  }
};
