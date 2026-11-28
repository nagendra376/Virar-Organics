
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
  const data = await categoryService.getCategories();

  res.status(200).json({
    success: true,
    data
  });
};

export const getAdminCategories = async (
  _req: Request,
  res: Response
) => {
  const data = await categoryService.getCategories(true);

  res.status(200).json({
    success: true,
    data
  });
};

export const createCategory = async (
  req: Request,
  res: Response
) => {
  const input = createCategorySchema.parse(req.body);
  const data = await categoryService.createCategory(input);

  res.status(201).json({
    success: true,
    message: "Category created",
    data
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

  const input = updateCategorySchema.parse(req.body);
  const data = await categoryService.updateCategory(id, input);

  res.status(200).json({
    success: true,
    message: "Category updated",
    data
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
