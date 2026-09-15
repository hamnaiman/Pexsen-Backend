import express from "express";
import {
  createConsultation,
  getConsultations,
  updateConsultationStatus,
  deleteConsultation,
} from "../controllers/consultationController.js";
import requireAuth from "../middleware/auth.js";

const router = express.Router();

router.post("/", createConsultation);
router.get("/", requireAuth, getConsultations);
router.patch("/:id", requireAuth, updateConsultationStatus);
router.delete("/:id", requireAuth, deleteConsultation);

export default router;