
import type { Request, Response } from "express";
import * as categoryService from "../services/category.service.js";
import {
  createCategorySchema,
  updateCategorySchema
} from "../validators/category.validator.js";
import { AppError } from "../utils/AppError.js";

export const getCategories = async (
  _req: Request,
  res: Response
) => {
  const categories = await categoryService.getCategories();

  res.status(200).json({
    success: true,
    data: categories
  });
};

export const getAdminCategories = async (
  _req: Request,
  res: Response
) => {
  const categories = await categoryService.getCategories(true);

  res.status(200).json({
    success: true,
    data: categories
  });
};

export const createCategory = async (
  req: Request,
  res: Response
) => {
  const data = createCategorySchema.parse(req.body);
  const category = await categoryService.createCategory(data);

  res.status(201).json({
    success: true,
    message: "Category created",
    data: category
  });
};

export const updateCategory = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new AppError("Invalid category ID", 400);
  }

  const data = updateCategorySchema.parse(req.body);
  const category = await categoryService.updateCategory(id, data);

  res.status(200).json({
    success: true,
    message: "Category updated",
    data: category
  });
};

export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new AppError("Invalid category ID", 400);
  }

  await categoryService.deleteCategory(id);

  res.status(200).json({
    success: true,
    message: "Category deactivated"
  });
};
