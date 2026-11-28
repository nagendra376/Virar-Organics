
import mongoose from "mongoose";

import Product from "../models/Product.js";
import Category from "../models/Category.js";

import { AppError } from "../utils/AppError.js";
import { slugify } from "../utils/slugify.js";

import type {
  CreateProductInput,
  UpdateProductInput
} from "../validators/product.validator.js";

// Escape special regex characters in search input.
const escapeRegex = (value: string) => {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// GET PUBLIC PRODUCTS
export const getProducts = async (params: {
  search?: string;
  category?: string;
  page: number;
  limit: number;
  availability?: string;
}) => {
  const {
    search,
    category,
    page,
    limit,
    availability
  } = params;

  const filter: Record<string, any> = {
    isActive: true
  };

  // Search by product name or description.
  if (search?.trim()) {
    const searchRegex = new RegExp(
      escapeRegex(search.trim()),
      "i"
    );

    filter.$or = [
      { name: searchRegex },
      { description: searchRegex }
    ];
  }

  // Filter using category slug.
  if (category) {
    const categoryDoc = await Category.findOne({
      slug: category,
      isActive: true
    }).select("_id");

    if (!categoryDoc) {
      return {
        products: [],
        pagination: {
          total: 0,
          page,
          limit,
          totalPages: 0
        }
      };
    }

    filter.category = categoryDoc._id;
  }

  // Show only products that have available stock.
  if (availability === "available") {
    filter.$expr = {
      $gt: [
        { $subtract: ["$stock", "$reservedStock"] },
        0
      ]
    };
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter)
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};


// GET SINGLE PRODUCT
export const getProductBySlug = async (
  slug: string
) => {
  const product = await Product.findOne({
    slug,
    isActive: true
  })
    .populate("category", "name slug")
    .lean();

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};


// GET ALL PRODUCTS FOR ADMIN
export const getAdminProducts = async (params: {
  search?: string;
  page: number;
  limit: number;
}) => {
  const filter: Record<string, any> = {};

  if (params.search?.trim()) {
    const regex = new RegExp(
      escapeRegex(params.search.trim()),
      "i"
    );

    filter.$or = [
      { name: regex },
      { description: regex }
    ];
  }

  const skip = (params.page - 1) * params.limit;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category", "name slug")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(params.limit)
      .lean(),

    Product.countDocuments(filter)
  ]);

  return {
    products,
    pagination: {
      total,
      page: params.page,
      limit: params.limit,
      totalPages: Math.ceil(total / params.limit)
    }
  };
};


// CREATE PRODUCT
export const createProduct = async (
  data: CreateProductInput
) => {
  const category = await Category.findOne({
    _id: data.category,
    isActive: true
  });

  if (!category) {
    throw new AppError(
      "Active category not found",
      404
    );
  }

  const slug = slugify(data.name);

  if (!slug) {
    throw new AppError("Invalid product name", 400);
  }

  const existingProduct = await Product.findOne({
    slug
  });

  if (existingProduct) {
    throw new AppError(
      "Product with this name already exists",
      409
    );
  }

  return await Product.create({
    ...data,
    slug,
    category: category._id,
    reservedStock: 0,
    isActive: true
  });
};


// UPDATE PRODUCT
export const updateProduct = async (
  id: string,
  data: UpdateProductInput
) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid product ID", 400);
  }

  const product = await Product.findById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  // Validate new category if supplied.
  if (data.category) {
    const category = await Category.findOne({
      _id: data.category,
      isActive: true
    });

    if (!category) {
      throw new AppError(
        "Active category not found",
        404
      );
    }

    product.category = category._id;
  }

  // Do not reduce total stock below reserved quantity.
  if (
    data.stock !== undefined &&
    data.stock < product.reservedStock
  ) {
    throw new AppError(
      `At least ${product.reservedStock} units are reserved`,
      409
    );
  }

  if (data.name !== undefined) {
    const slug = slugify(data.name);

    if (!slug) {
      throw new AppError("Invalid product name", 400);
    }

    const existingProduct = await Product.findOne({
      slug,
      _id: { $ne: id }
    });

    if (existingProduct) {
      throw new AppError(
        "Another product already uses this name",
        409
      );
    }

    product.name = data.name;
    product.slug = slug;
  }

  if (data.description !== undefined) {
    product.description = data.description;
  }

  if (data.unit !== undefined) {
    product.unit = data.unit;
  }

  if (data.price !== undefined) {
    product.price = data.price;
  }

  if (data.stock !== undefined) {
    product.stock = data.stock;
  }

  if (data.imageUrl !== undefined) {
    product.imageUrl = data.imageUrl;
  }

  if (data.isActive !== undefined) {
    if (data.isActive === false && product.reservedStock > 0) {
      throw new AppError(
        "Cannot deactivate a product with active reservations",
        409
      );
    }

    product.isActive = data.isActive;
  }

  return await product.save();
};


// SOFT DELETE PRODUCT
export const deleteProduct = async (id: string) => {
  return await updateProduct(id, {
    isActive: false
  });
};
