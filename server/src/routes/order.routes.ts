
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  createOrder,
  getMyOrders,
  cancelOrder
} from "../controllers/order.controller.js";

const router = Router();

router.use(authenticate);

router.post("/", authorize("customer"), createOrder);
router.get("/my-orders", authorize("customer"), getMyOrders);
router.patch("/:id/cancel", authorize("admin"), cancelOrder);

export default router;
