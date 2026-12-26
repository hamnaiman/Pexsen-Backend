import express from "express";

import {
  sendChatMessage,
} from "../controllers/chatController.js";
import { createChatLead } from "../controllers/leadController.js";

const router = express.Router();

router.post("/", sendChatMessage);
router.post("/leads", createChatLead);

export default router;
