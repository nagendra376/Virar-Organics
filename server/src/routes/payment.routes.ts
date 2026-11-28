
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { createPayment } from "../controllers/payment.controller.js";

const router = Router();

router.post(
  "/create",
  authenticate,
  authorize("customer"),
  createPayment
);

export default router;
