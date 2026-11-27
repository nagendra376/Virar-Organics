import mongoose, { Schema, type Document, type Types } from "mongoose";

export type LeadStatus = "New" | "Contacted" | "Converted" | "Lost";

export interface ILead extends Document {
  name: string;
  phone: string;
  email: string;
  productName: string;
  product?: Types.ObjectId;
  quantity: string;
  message?: string;
  status: LeadStatus;
  followUpDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const leadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    productName: { type: String, required: true, trim: true },
    product: { type: Schema.Types.ObjectId, ref: "Product" },
    quantity: { type: String, required: true, trim: true }, // e.g. "100 kg" or "20 Litres"
    message: { type: String, trim: true },
    status: {
      type: String,
      enum: ["New", "Contacted", "Converted", "Lost"],
      default: "New",
      index: true,
    },
    followUpDate: { type: Date, default: null, index: true },
  },
  { timestamps: true }
);

export default mongoose.model<ILead>("Lead", leadSchema);