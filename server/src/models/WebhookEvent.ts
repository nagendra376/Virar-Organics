import mongoose, { Schema, type Document } from "mongoose";

export interface IWebhookEvent extends Document {
  eventId: string;
  eventType: string;
  processedAt: Date;
}

const webhookEventSchema = new Schema<IWebhookEvent>(
  {
    eventId: { type: String, required: true, unique: true },
    eventType: { type: String, required: true },
    processedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model<IWebhookEvent>("WebhookEvent", webhookEventSchema);