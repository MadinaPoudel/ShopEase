import express from "express";
import multer from "multer";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { uploadImage } from "../controllers/uploadController.js";

const router = express.Router();
const upload = multer({ dest: "temp/" });

router.post("/image", authMiddleware, upload.single("image"), uploadImage);

export default router;
