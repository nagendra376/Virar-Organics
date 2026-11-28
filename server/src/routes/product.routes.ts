
import { Router } from "express";

import {
  getProducts,
  getProductBySlug,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct
} from "../controllers/product.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

// Public routes
router.get("/", getProducts);

router.get("/:slug", getProductBySlug);

// Admin-only product listing
router.get(
  "/admin",
  authenticate,
  authorize("admin"),
  getAdminProducts
);

// All remaining routes require admin access
router.use(authenticate, authorize("admin"));

router.post("/", createProduct);

router.patch("/:id", updateProduct);

router.delete("/:id", deleteProduct);

export default router;
