import express from "express";
import { getDashboardStats } from "../controllers/Statscontroller.js";

// ⚠️ Swap in your actual admin-auth middleware (whatever protects your
// other /api/admin routes today), so this isn't publicly readable.
// import { protectAdmin } from "../middleware/auth.js";

const router = express.Router();

// router.get("/stats", protectAdmin, getDashboardStats);
router.get("/stats", getDashboardStats);

export default router;

