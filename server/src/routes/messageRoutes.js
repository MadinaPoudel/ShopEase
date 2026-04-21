import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { listMessages, sendMessage } from "../controllers/messageController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/", listMessages);
router.post("/", sendMessage);

export default router;
