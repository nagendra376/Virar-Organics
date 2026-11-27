import type {
  Request,
  Response,
  NextFunction
} from "express";

import type { userRole } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const authorize = (
  ...allowedRoles: userRole[]
) => {

  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ) => {

    if (!req.user) {
      throw new AppError(
        "Authentication required",
        401
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        "Access denied",
        403
      );
    }

    next();
  };
};