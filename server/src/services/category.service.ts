
import Category from "../models/Category.js";
import Product from "../models/Product.js";
import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput
} from "../validators/category.validator.js";

// Get categories
export const getCategories = async (admin = false) => {
  const filter = admin ? {} : { isActive: true };

  return Category.find(filter).sort({ name: 1 });
};

// Create category
export const createCategory = async (
  data: CreateCategoryInput
) => {
  const slug = slugify(data.name);

  const existing = await Category.findOne({ slug });

  if (existing) {
    throw new AppError("Category already exists", 409);
  }

  return Category.create({
    name: data.name,
    slug
  });
};

// Update category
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
      throw new AppError(
        "Category has active products",
        409
      );
    }
  }

  if (data.isActive !== undefined) {
    category.isActive = data.isActive;
  }

  return category.save();
};

// Delete category (soft delete)
export const deleteCategory = async (id: string) => {
  return updateCategory(id, { isActive: false });
};
