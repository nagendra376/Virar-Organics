import { z } from "zod";

export const enquirySchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  phone: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{5,19}$/, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address").max(254),
  productName: z.string().trim().min(1, "Enter a product name").max(150),
  quantity: z.string().trim().min(1, "Enter the quantity").max(50),
  message: z.string().trim().min(1, "Enter a message").max(1000),
});

export const leadUpdateSchema = z.object({
  status: z.enum(["New", "Contacted", "Converted", "Lost"]),
  followUpDate: z.iso.date().nullable(),
});

export const leadNoteSchema = z.object({
  note: z.string().trim().min(1, "Enter a note").max(1000),
});
