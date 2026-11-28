
import type { Request, Response } from "express";
import * as orderService from "../services/order.service.js";
import { AppError } from "../utils/AppError.js";

export const createOrder = async (
  req: Request,
  res: Response
) => {
  const { items, shippingAddress, paymentMethod } = req.body;

  if (
    !Array.isArray(items) ||
    !shippingAddress ||
    !["ONLINE", "COD"].includes(paymentMethod)
  ) {
    throw new AppError("Invalid order details", 400);
  }

  const order = await orderService.createOrder(
    req.user!.id,
    { items, shippingAddress, paymentMethod }
  );

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    data: order
  });
};

export const getMyOrders = async (
  req: Request,
  res: Response
) => {
  const orders = await orderService.getMyOrders(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    data: orders
  });
};

export const cancelOrder = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new AppError("Invalid order ID", 400);
  }

  const order = await orderService.cancelOrder(id);

  res.status(200).json({
    success: true,
    message: "Order cancelled successfully",
    data: order
  });
};

export async function listAdminOrders(_req: Request, res: Response) {
  const orders = await orderService.listAdminOrders();
  res.json({ success: true, data: orders });
}

export async function updateOrderStatus(req: Request, res: Response) {
  const { id } = req.params;
  const status = req.body?.status;
  if (typeof id !== "string" || (status !== "Shipped" && status !== "Delivered" && status !== "Cancelled")) {
    throw new AppError("Invalid order ID or status", 400);
  }

  const order = await orderService.updateOrderStatus(id, status);
  res.json({ success: true, data: order });
}
