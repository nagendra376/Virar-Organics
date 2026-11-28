import { Router } from "express";
import { addLeadNote, listLeadNotes, listLeads, submitEnquiry, updateLead } from "../controllers/lead.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";

const router = Router();

router.post("/enquiry", submitEnquiry);
router.use(authenticate, authorize("admin", "sales_executive"));
router.get("/", listLeads);
router.patch("/:id", updateLead);
router.get("/:id/notes", listLeadNotes);
router.post("/:id/notes", addLeadNote);

export default router;
