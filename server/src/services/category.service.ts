
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput
} from "../validators/category.validator.js";

export const getCategories = async (admin = false) => {
  return Category.find(
    admin ? {} : { isActive: true }
  ).sort({ name: 1 });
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

export const updateCategory = async (
  id: string,
  data: UpdateCategoryInput
) => {
  const category = await Category.findById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  if (data.name !== undefined) {
    const slug = slugify(data.name);

    const existing = await Category.findOne({
      slug,
      _id: { $ne: id }
    });

    if (existing) {
      throw new AppError("Category already exists", 409);
    }

    category.name = data.name;
    category.slug = slug;
  }

  if (data.isActive === false) {
    const hasProducts = await Product.exists({
      category: id,
      isActive: true
    });

    if (hasProducts) {
      throw new AppError("Category has active products", 409);
    }
  }

  if (data.isActive !== undefined) {
    category.isActive = data.isActive;
  }

  return category.save();
};

export const deleteCategory = async (id: string) => {
  return updateCategory(id, { isActive: false });
};
