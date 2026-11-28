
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

router.get("/", getProducts);

router.get("/admin", authenticate, authorize("admin"), getAdminProducts);

router.get("/:slug", getProductBySlug);

router.use(authenticate, authorize("admin"));

router.post("/", createProduct);
router.patch("/:id", updateProduct);
router.delete("/:id", deleteProduct);

export default router;
