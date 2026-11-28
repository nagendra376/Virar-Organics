
import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().trim().min(2).max(150),

  description: z.string().trim().min(10).max(2000),

  category: z.string().regex(
    /^[a-f\d]{24}$/i,
    "Invalid category ID"
  ),

  unit: z.string().trim().min(1).max(30),

  price: z.number().finite().positive(),

  stock: z.number().int().min(0),

  imageUrl: z.union([
    z.string().url(),
    z.literal("")
  ]).optional()
});

export const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),

  description: z.string().trim().min(10).max(2000).optional(),

  category: z.string().regex(
    /^[a-f\d]{24}$/i
  ).optional(),

  unit: z.string().trim().min(1).max(30).optional(),

  price: z.number().finite().positive().optional(),

  stock: z.number().int().min(0).optional(),
  expectedStock: z.number().int().min(0).optional(),

  imageUrl: z.union([
    z.string().url(),
    z.literal("")
  ]).optional(),

  isActive: z.boolean().optional()
}).refine(
  (data) => Object.keys(data).some(key => key !== "expectedStock"),
  {
    message: "At least one field is required"
  }
);

export type CreateProductInput =
  z.infer<typeof createProductSchema>;

export type UpdateProductInput =
  z.infer<typeof updateProductSchema>;
