import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { getDashboard } from "../services/dashboard.service.js";

const router = Router();

router.get("/", authenticate, authorize("admin"), async (_req, res) => {
  res.json({ success: true, data: await getDashboard() });
});

export default router;
