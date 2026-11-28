import { Router } from "express";
import rateLimit from "express-rate-limit";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  register,
  login
} from "../controllers/auth.controller.js";

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20
});

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

router.get("/me", authenticate, (req, res) => {
  res.json({ role: req.user!.role });
});

export default router;
