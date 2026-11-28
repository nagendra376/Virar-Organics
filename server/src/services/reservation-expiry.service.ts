
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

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

        for (const orderItem of order.items) {
          const result = await Product.updateOne(
            { _id: orderItem.product },
            {
              $inc: {
                stock: orderItem.quantity
              }
            },
            { session }
          );

          if (result.matchedCount === 0) {
            throw new Error("Product not found during stock restoration");
          }
        }
      });
    } finally {
      await session.endSession();
    }
  }
};
