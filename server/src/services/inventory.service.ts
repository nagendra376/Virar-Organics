
import mongoose from "mongoose";
import Product from "../models/Product.js";
import { AppError } from "../utils/AppError.js";

export interface CartItem {
  productId: string;
  quantity: number;
}

export const reserveStock = async (
  items: CartItem[],
  session: mongoose.ClientSession
) => {
  const reservedItems = [];

  for (const item of items) {
    if (
      !mongoose.isValidObjectId(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1
    ) {
      throw new AppError("Invalid cart item", 400);
    }

    const product = await Product.findOneAndUpdate(
      {
        _id: item.productId,
        isActive: true,
        stock: { $gte: item.quantity }
      },
      {
        $inc: {
          stock: -item.quantity
        }
      },
      {
        new: true,
        session
      }
    );

    if (!product) {
      throw new AppError(
        "Product unavailable or insufficient stock",
        409
      );
    }

    reservedItems.push({
      product: product._id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      quantity: item.quantity
    });
  }

  return reservedItems;
};

export const restoreStock = async (
  items: CartItem[],
  session: mongoose.ClientSession
) => {
  for (const item of items) {
    const result = await Product.updateOne(
      { _id: item.productId },
      {
        $inc: {
          stock: item.quantity
        }
      },
      { session }
    );

    if (result.matchedCount === 0) {
      throw new AppError("Product not found", 404);
    }
  }
};
