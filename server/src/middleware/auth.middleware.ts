import type {
  Request,
  Response,
  NextFunction
} from "express";

import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {

  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    throw new AppError(
      "Authentication required",
      401
    );
  }

  const token = authorization.split(" ")[1];

  let userId: string;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET!
    );

    if (
      typeof decoded === "string" ||
      typeof decoded.userId !== "string"
    ) {
      throw new Error("Invalid payload");
    }

    userId = decoded.userId;

  } catch {
    throw new AppError(
      "Invalid or expired token",
      401
    );
  }

  const user = await User.findById(userId);

  if (!user) {
    throw new AppError("User not found", 401);
  }

  req.user = {
    id: user._id.toString(),
    role: user.role
  };

  next();
};