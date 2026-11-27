import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name is too short")
    .max(100, "Category name is too long"),
});

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .optional(),

  isActive: z.boolean().optional(),
}).refine(
  (data) =>
    data.name !== undefined ||
    data.isActive !== undefined,
  {
    message: "At least one field is required"
  }
);

export type CreateCategoryInput =
  z.infer<typeof createCategorySchema>;

export type UpdateCategoryInput =
  z.infer<typeof updateCategorySchema>;