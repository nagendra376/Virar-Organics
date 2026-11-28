
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import razorpay from "../config/razorpay.js";
import { AppError } from "../utils/AppError.js";

export const createPayment = async (
  orderId: string,
  userId: string
) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError("Invalid order ID", 400);
  }

  const filter = {
  _id: orderId,
  user: userId,
  paymentMethod: "ONLINE" as const,
  paymentStatus: "pending" as const,
  orderStatus: "Pending" as const,
  stockRestored: false,
  reservationExpiresAt: { $gt: new Date() }
};

  const order = await Order.findOne(filter);

  if (!order) {
    throw new AppError(
      "Order unavailable or reservation expired",
      409
    );
  }

  const amount = Math.round(order.totalAmount * 100);

  if (order.razorpayOrderId) {
    return {
      razorpayOrderId: order.razorpayOrderId,
      amount,
      currency: "INR",
      keyId: process.env.RAZORPAY_KEY_ID
    };
  }

  const razorpayOrder = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: orderId
  });

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const updatedOrder = await Order.findOneAndUpdate(
        {
          ...filter,
          reservationExpiresAt: { $gt: new Date() },
          razorpayOrderId: { $exists: false }
        },
        {
          $set: {
            razorpayOrderId: razorpayOrder.id
          }
        },
        { new: true, session }
      );

      if (!updatedOrder) {
        throw new AppError(
          "Reservation expired or payment already initiated",
          409
        );
      }

      await Payment.create(
        [{
          order: orderId,
          gateway: "razorpay",
          razorpayOrderId: razorpayOrder.id,
          amount,
          status: "created"
        }],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }

  return {
    razorpayOrderId: razorpayOrder.id,
    amount,
    currency: "INR",
    keyId: process.env.RAZORPAY_KEY_ID
  };
};
