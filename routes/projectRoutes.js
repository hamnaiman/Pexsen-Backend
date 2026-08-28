import express from "express";
import requireAuth from "../middleware/auth.js";
import upload from "../middleware/upload.js";
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController.js";

const router = express.Router();

// Public routes - portfolio page inhe use karta hai
router.get("/", getProjects);
router.get("/:id", getProjectById);

// Protected routes - sirf logged-in admin
router.post("/", requireAuth, upload.single("image"), createProject);
router.put("/:id", requireAuth, upload.single("image"), updateProject);
router.delete("/:id", requireAuth, deleteProject);

export default router;
