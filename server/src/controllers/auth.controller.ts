import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

import {
  registerSchema,
  loginSchema
} from "../validators/auth.validator.js";

const generateToken = (userId: string) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET!,
    { expiresIn: "1d" }
  );
};

export const register = async (
  req: Request,
  res: Response
) => {
  const { name, email, password } =
    registerSchema.parse(req.body);

  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    throw new AppError(
      "Email already registered",
      409
    );
  }

  const passwordHash = await bcrypt.hash(
    password,
    12
  );

  const user = await User.create({
    name,
    email: normalizedEmail,
    passwordHash,
    role: "customer"
  });

  const token = generateToken(
    user._id.toString()
  );

  res.status(201).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};

export const login = async (
  req: Request,
  res: Response
) => {
  const { email, password } =
    loginSchema.parse(req.body);

  const user = await User.findOne({
    email: email.toLowerCase()
  }).select("+passwordHash");

  if (!user) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      401
    );
  }

  const token = generateToken(
    user._id.toString()
  );

  res.status(200).json({
    success: true,
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    }
  });
};