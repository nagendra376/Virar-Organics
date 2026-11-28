import type { Request, Response } from "express";
import Lead from "../models/Lead.js";
import { enquirySchema } from "../validators/lead.validator.js";

export async function submitEnquiry(req: Request, res: Response) {
  const enquiry = enquirySchema.parse(req.body);
  await Lead.create(enquiry);
  res.status(201).json({ success: true });
}
