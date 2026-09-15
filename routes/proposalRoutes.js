import express from "express";
import {
  createProposal,
  getProposals,
  updateProposalStatus,
  deleteProposal,
} from "../controllers/proposalController.js";
import requireAuth from "../middleware/auth.js"; // 

const router = express.Router();

router.post("/", createProposal);
router.get("/", requireAuth, getProposals);
router.patch("/:id", requireAuth, updateProposalStatus);
router.delete("/:id", requireAuth, deleteProposal);

export default router;