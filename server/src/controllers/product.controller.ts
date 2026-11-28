
import type { Request, Response } from "express";

import * as productService
  from "../services/product.service.js";

import {
  createProductSchema,
  updateProductSchema
} from "../validators/product.validator.js";

import { AppError } from "../utils/AppError.js";


// Helper for safe pagination.
const getPagination = (req: Request) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 8);

  if (
    !Number.isSafeInteger(page) ||
    !Number.isSafeInteger(limit) ||
    page < 1 ||
    limit < 1 ||
    limit > 100
  ) {
    throw new AppError(
      "Invalid pagination parameters",
      400
    );
  }

  return { page, limit };
};


// PUBLIC PRODUCT LIST
export const getProducts = async (
  req: Request,
  res: Response
) => {
  const { page, limit } = getPagination(req);

  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const category =
    typeof req.query.category === "string"
      ? req.query.category
      : undefined;

  const availability =
    typeof req.query.availability === "string"
      ? req.query.availability
      : undefined;

  const result = await productService.getProducts({
    search,
    category,
    availability,
    page,
    limit
  });

  res.status(200).json({
    success: true,
    ...result
  });
};


// SINGLE PRODUCT
export const getProductBySlug = async (
  req: Request,
  res: Response
) => {
  const { slug } = req.params;

  if (typeof slug !== "string") {
    throw new AppError("Invalid product slug", 400);
  }

  const product =
    await productService.getProductBySlug(slug);

  res.status(200).json({
    success: true,
    data: product
  });
};


// ADMIN PRODUCT LIST
export const getAdminProducts = async (
  req: Request,
  res: Response
) => {
  const { page, limit } = getPagination(req);

  const search =
    typeof req.query.search === "string"
      ? req.query.search
      : undefined;

  const result = await productService.getAdminProducts({
    search,
    page,
    limit
  });

  res.status(200).json({
    success: true,
    ...result
  });
};


// CREATE PRODUCT
export const createProduct = async (
  req: Request,
  res: Response
) => {
  const data = createProductSchema.parse(req.body);

  const product =
    await productService.createProduct(data);

  res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product
  });
};


// UPDATE PRODUCT
export const updateProduct = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError("Invalid product ID", 400);
  }

  const data = updateProductSchema.parse(req.body);

  const product =
    await productService.updateProduct(id, data);

  res.status(200).json({
    success: true,
    message: "Product updated successfully",
    data: product
  });
};


// DELETE PRODUCT
export const deleteProduct = async (
  req: Request,
  res: Response
) => {
  const { id } = req.params;

  if (typeof id !== "string") {
    throw new AppError("Invalid product ID", 400);
  }

  await productService.deleteProduct(id);

  res.status(200).json({
    success: true,
    message: "Product deactivated successfully"
  });
};
