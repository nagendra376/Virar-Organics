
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

// Public
router.get("/", getProducts);

// Admin listing must come before /:slug
router.get("/admin", authenticate, authorize("admin"), getAdminProducts);

// Public product details
router.get("/:slug", getProductBySlug);

// Admin product management
router.use(authenticate, authorize("admin"));

router.post("/", createProduct);
router.patch("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
