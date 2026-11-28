
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import razorpay from "../config/razorpay.js";
import { AppError } from "../utils/AppError.js";
import { createHmac, timingSafeEqual } from "node:crypto";
import WebhookEvent from "../models/WebhookEvent.js";

export const createPayment = async (
  orderId: string,
  userId: string
) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError("Invalid order ID", 400);
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  if (!keyId?.startsWith("rzp_test_")) {
    throw new AppError("Razorpay TEST mode is required", 503);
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
      keyId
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
    keyId
  };
};


export const verifyWebhookSignature = (
  body: Buffer,
  signature: string
) => {
  const expected = createHmac(
    "sha256",
    process.env.RAZORPAY_WEBHOOK_SECRET!
  )
    .update(body)
    .digest("hex");

  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  return (
    actualBuffer.length === expectedBuffer.length &&
    timingSafeEqual(actualBuffer, expectedBuffer)
  );
};


export const processWebhook = async (
  eventId: string,
  body: Buffer
) => {
  const event = JSON.parse(body.toString());

  if (event.event !== "payment.captured") {
    return;
  }

  const payment = event.payload.payment.entity;

  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const processed = await WebhookEvent.exists({
        eventId
      }).session(session);

      if (processed) return;

      const order = await Order.findOne({
        razorpayOrderId: payment.order_id,
        paymentMethod: "ONLINE"
      }).session(session);

      if (!order) {
        throw new AppError("Order not found", 404);
      }

      if (
        payment.amount !== Math.round(order.totalAmount * 100) ||
        payment.currency !== "INR" ||
        payment.status !== "captured"
      ) {
        throw new AppError("Invalid payment details", 400);
      }

      const paymentRecord = await Payment.findOne({
        razorpayOrderId: payment.order_id,
        order: order._id
      }).session(session);

      if (!paymentRecord) {
        throw new AppError("Payment record not found", 404);
      }

      if (
        paymentRecord.razorpayPaymentId === payment.id &&
        ["captured", "refund_pending", "refunded"].includes(
          paymentRecord.status
        )
      ) {
        await WebhookEvent.create(
          [{ eventId, eventType: event.event }],
          { session }
        );

        return;
      }

      if (
        paymentRecord.razorpayPaymentId &&
        paymentRecord.razorpayPaymentId !== payment.id
      ) {
        throw new AppError(
          "Unexpected additional payment",
          409
        );
      }

      if (order.paymentStatus === "paid") {
        throw new AppError("Payment already confirmed", 409);
      }

      if (
        order.orderStatus === "Cancelled" ||
        order.stockRestored
      ) {
        paymentRecord.razorpayPaymentId = payment.id;
        paymentRecord.status = "refund_pending";

        await paymentRecord.save({ session });
      } else {
        if (order.orderStatus !== "Pending") {
          throw new AppError("Invalid order status", 409);
        }

        paymentRecord.razorpayPaymentId = payment.id;
        paymentRecord.status = "captured";

        order.paymentStatus = "paid";
        order.paidAt = new Date();
        order.orderStatus = "Paid";

        await paymentRecord.save({ session });
        await order.save({ session });
      }

      await WebhookEvent.create(
        [{ eventId, eventType: event.event }],
        { session }
      );
    });
  } finally {
    await session.endSession();
  }
};
