
import Category from "../models/Category.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";
import type { CreateCategoryInput } from "../validators/category.validator.js";

export const getCategories = async () => {
  return Category.find({ isActive: true }).sort({ name: 1 });
};

export const createCategory = async (
  data: CreateCategoryInput
) => {
  const slug = slugify(data.name);

  if (!slug) {
    throw new AppError("Invalid category name", 400);
  }

  const existing = await Category.findOne({ slug });

  if (existing) {
    throw new AppError("Category already exists", 409);
  }

  return Category.create({
    name: data.name,
    slug
  });
};
