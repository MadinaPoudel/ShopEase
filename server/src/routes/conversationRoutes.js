import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { listConversations, createConversation } from "../controllers/conversationController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", listConversations);
router.post("/", createConversation);

export default router;
