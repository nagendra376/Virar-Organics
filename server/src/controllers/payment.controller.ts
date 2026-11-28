
import type { Request, Response } from "express";
import * as paymentService from "../services/payment.service.js";
import { AppError } from "../utils/AppError.js";

export const createPayment = async (
  req: Request,
  res: Response
) => {
  const { orderId } = req.body;

  if (typeof orderId !== "string") {
    throw new AppError("Order ID is required", 400);
  }

  const data = await paymentService.createPayment(
    orderId,
    req.user!.id
  );

  res.status(200).json({
    success: true,
    data
  });
};
