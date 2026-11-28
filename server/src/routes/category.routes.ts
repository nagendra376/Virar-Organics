
import { Router } from "express";
import {
  getCategories,
  createCategory
} from "../controllers/category.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.get("/", getCategories);

router.post("/", authenticate, authorize("admin"), createCategory);

export default router;
