
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Order from "../models/Order.js";
import type { IOrder, OrderStatus } from "../models/Order.js";
import Payment from "../models/Payment.js";
import { AppError } from "../utils/AppError.js";
import {
  reserveStock,
  restoreStock,
  type CartItem
} from "./inventory.service.js";

interface CreateOrderInput {
  items: CartItem[];
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
  };
  paymentMethod: "ONLINE" | "COD";
}

export const createOrder = async (
  userId: string,
  data: CreateOrderInput
) => {
  if (!data.items.length) {
    throw new AppError("Cart is empty", 400);
  }

  const itemsMap = new Map<string, number>();

  for (const item of data.items) {
    if (
      !mongoose.isValidObjectId(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new AppError("Invalid cart item", 400);
    }

    const id = item.productId;

    itemsMap.set(
      id,
      (itemsMap.get(id) || 0) + item.quantity
    );
  }

  const items = Array.from(itemsMap, ([productId, quantity]) => ({
    productId,
    quantity
  }));

  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const reservedItems = await reserveStock(
        items,
        session
      );

      const subtotal = reservedItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      );

      const expiresAt =
        data.paymentMethod === "ONLINE"
          ? new Date(Date.now() + 10 * 60 * 1000)
          : undefined;

      const [order] = await Order.create(
        [{
          orderNumber: `ORD-${Date.now()}-${randomBytes(3).toString("hex")}`,
          user: userId,
          items: reservedItems,
          shippingAddress: data.shippingAddress,
          subtotal,
          deliveryFee: 0,
          totalAmount: subtotal,
          paymentMethod: data.paymentMethod,
          paymentStatus: "pending",
          orderStatus: "Pending",
          stockRestored: false,
          reservationExpiresAt: expiresAt
        }],
        { session }
      );

      createdOrder = order;
    });

    return createdOrder;
  } finally {
    await session.endSession();
  }
};

export const getMyOrders = async (userId: string) => {
  return Order.find({ user: userId })
    .sort({ createdAt: -1 });
};

export const cancelOrder = async (
  orderId: string
) => {
  if (!mongoose.isValidObjectId(orderId)) {
    throw new AppError("Invalid order ID", 400);
  }

  const session = await mongoose.startSession();

  try {
    let cancelledOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: orderId,
        orderStatus: { $in: ["Pending", "Paid"] },
        stockRestored: false
      }).session(session);

      if (!order) {
        throw new AppError(
          "Order cannot be cancelled",
          409
        );
      }

      await restoreStock(
        order.items.map(item => ({
          productId: item.product.toString(),
          quantity: item.quantity
        })),
        session
      );

      if (order.paymentMethod === "ONLINE" && order.paymentStatus === "paid") {
        const payment = await Payment.updateOne(
          { order: order._id, status: "captured" },
          { $set: { status: "refund_pending" } },
          { session },
        );
        if (!payment.matchedCount) {
          throw new AppError("Captured payment could not be found", 409);
        }
      }

      order.orderStatus = "Cancelled";
      order.stockRestored = true;

      await order.save({ session });

      cancelledOrder = order;
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

function nextStatuses(order: Pick<IOrder, "orderStatus" | "paymentMethod">): OrderStatus[] {
  switch (order.orderStatus) {
    case "Pending":
      return order.paymentMethod === "COD" ? ["Shipped", "Cancelled"] : ["Cancelled"];
    case "Paid":
      return ["Shipped", "Cancelled"];
    case "Shipped":
      return ["Delivered"];
    default:
      return [];
  }
}

export async function listAdminOrders() {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  return orders.map(order => ({ ...order, nextStatuses: nextStatuses(order) }));
}

export async function updateOrderStatus(orderId: string, status: "Shipped" | "Delivered" | "Cancelled") {
  if (status === "Cancelled") return cancelOrder(orderId);
  if (!mongoose.isValidObjectId(orderId)) throw new AppError("Invalid order ID", 400);

  const order = await Order.findById(orderId);
  if (!order) throw new AppError("Order not found", 404);
  if (!nextStatuses(order).includes(status)) throw new AppError("Order cannot move to that status", 409);

  const updates: { orderStatus: OrderStatus; paymentStatus?: "paid"; paidAt?: Date } = { orderStatus: status };
  if (status === "Delivered" && order.paymentMethod === "COD") {
    updates.paymentStatus = "paid";
    updates.paidAt = order.paidAt ?? new Date();
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, orderStatus: order.orderStatus },
    { $set: updates },
    { new: true },
  );
  if (!updated) throw new AppError("Order changed. Refresh and try again.", 409);
  return updated;
}
