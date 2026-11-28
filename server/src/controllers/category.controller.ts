
import type { Request, Response } from "express";
import * as categoryService from "../services/category.service.js";
import { createCategorySchema } from "../validators/category.validator.js";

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
