
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import {
  createOrder,
  getMyOrders,
  cancelOrder
} from "../controllers/order.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", createOrder);
router.get("/my-orders", getMyOrders);
router.patch("/:id/cancel", cancelOrder);

export default router;
