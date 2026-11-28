import type { Request, Response } from "express";
import mongoose from "mongoose";
import Lead from "../models/Lead.js";
import type { LeadStatus } from "../models/Lead.js";
import { AppError } from "../utils/AppError.js";
import { enquirySchema, leadUpdateSchema } from "../validators/lead.validator.js";

const allowedPrevious: Record<LeadStatus, LeadStatus[]> = {
  New: ["New"],
  Contacted: ["New", "Contacted"],
  Converted: ["Contacted", "Converted"],
  Lost: ["Contacted", "Lost"],
};

export async function submitEnquiry(req: Request, res: Response) {
  const enquiry = enquirySchema.parse(req.body);
  await Lead.create(enquiry);
  res.status(201).json({ success: true });
}

export async function listLeads(_req: Request, res: Response) {
  const leads = await Lead.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: leads });
}

export async function updateLead(req: Request, res: Response) {
  const { id } = req.params;
  if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid lead ID", 400);
  }

  const { status, followUpDate } = leadUpdateSchema.parse(req.body);
  const result = await Lead.updateOne(
    { _id: id, status: { $in: allowedPrevious[status] } },
    { $set: { status, followUpDate: followUpDate ? new Date(`${followUpDate}T00:00:00+05:30`) : null } },
  );

  if (!result.matchedCount) {
    throw new AppError("The lead changed or is no longer available. Refresh and try again.", 409);
  }

  res.json({ success: true });
}
