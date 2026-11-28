import { z } from "zod";

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name is too short")
    .max(100, "Category name is too long"),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
