import mongoose, { Schema, type Document, type Types } from "mongoose";

export interface ILeadNote extends Document {
  lead: Types.ObjectId;
  author: Types.ObjectId;
  note: string;
  createdAt: Date;
}

const leadNoteSchema = new Schema<ILeadNote>(
  {
    lead: { type: Schema.Types.ObjectId, ref: "Lead", required: true, index: true },
    author: { type: Schema.Types.ObjectId, ref: "User", required: true },
    note: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

export default mongoose.model<ILeadNote>("LeadNote", leadNoteSchema);