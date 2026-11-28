
import type { userRole } from "../models/User.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: userRole;
      };
    }
  }
}

export {};
