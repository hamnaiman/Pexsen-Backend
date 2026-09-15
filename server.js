import "dotenv/config";

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import proposalRoutes from "./routes/proposalRoutes.js";
import consultationRoutes from "./routes/consultationRoutes.js";
import statsRoutes from "./routes/StatsRoutes.js";

// ==========================================
// ES Module __dirname replacement
// ==========================================
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// Express App
// ==========================================
const app = express();

// ==========================================
// Database Connection
// ==========================================
connectDB();

// ==========================================
// CORS
// ==========================================
app.use(
  cors({
    origin:
      process.env.FRONTEND_URL ||
      process.env.CLIENT_URL ||
      "http://localhost:5173",
    credentials: true,
  })
);

// ==========================================
// Body Parser
// ==========================================
app.use(express.json({ limit: "2mb" }));

// ==========================================
// Static Uploads
// ==========================================
// Uploaded images ko publicly serve karega
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// ==========================================
// API Routes
// ==========================================

// Authentication
app.use("/api/auth", authRoutes);

// Projects / Portfolio
app.use("/api/projects", projectRoutes);

// AI Chat + RAG
app.use("/api/chat", chatRoutes);


app.use("/api/proposals", proposalRoutes);
app.use("/api/consultations" , consultationRoutes);
app.use("/api/stats", statsRoutes);
// ==========================================
// Health Check
// ==========================================
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PEXSEN AI Backend is running",
  });
});

// ==========================================
// Start Server
// ==========================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});