import { Router } from "express";
import { submitEnquiry } from "../controllers/lead.controller.js";

const router = Router();

router.post("/enquiry", submitEnquiry);

export default router;
