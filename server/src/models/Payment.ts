import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface IPayment extends Document {
  order: Types.ObjectId;
  gateway: "razorpay";
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  status: "created" | "captured" | "failed";
  rawPayload?: Record<string, unknown>;
}

const paymentSchema = new Schema<IPayment>(
  {
    order: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    gateway: { type: String, enum: ["razorpay"], default: "razorpay" },
    razorpayOrderId: { type: String, required: true, index: true },
    razorpayPaymentId: { type: String, unique: true, sparse: true },
    razorpaySignature: { type: String },
    amount: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["created", "captured", "failed"], default: "created" },
    rawPayload: { type: Schema.Types.Mixed },
  },
  { timestamps: true }
);

export default mongoose.model<IPayment>("Payment", paymentSchema);