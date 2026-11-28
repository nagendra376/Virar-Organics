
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


export const handleWebhook = async (
  req: Request,
  res: Response
) => {
  const signature = req.get("x-razorpay-signature");
  const eventId = req.get("x-razorpay-event-id");

  if (!signature || !eventId || !Buffer.isBuffer(req.body)) {
    throw new AppError("Invalid webhook request", 400);
  }

  const valid = paymentService.verifyWebhookSignature(
    req.body,
    signature
  );

  if (!valid) {
    throw new AppError("Invalid webhook signature", 400);
  }

  await paymentService.processWebhook(eventId, req.body);

  res.status(200).json({
    success: true
  });
};
