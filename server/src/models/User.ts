import mongoose, { Schema, type Document } from "mongoose";

export type userRole = "customer" | "admin" | "sales_executive";

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role: userRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ["customer", "admin", "sales_executive"],
      default: "customer",
    },
  },
  { timestamps: true },
);

export default mongoose.model<IUser>("User", userSchema);
