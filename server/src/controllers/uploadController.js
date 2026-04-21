import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import cloudinary from "../config/cloudinary.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, "..", "..", "public", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

export const uploadImage = async (req, res, next) => {
  try {
    if (req.body.imageUrl) {
      return res.json({ url: req.body.imageUrl });
    }
    if (!req.file) return res.status(400).json({ message: "No file sent" });
    const useCloudinary =
      process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET && process.env.CLOUDINARY_CLOUD_NAME;
    if (useCloudinary) {
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "shopease",
        resource_type: "image",
      });
      fs.unlink(req.file.path, () => {});
      return res.json({ url: result.secure_url });
    }
    const targetPath = path.join(uploadDir, `${Date.now()}-${req.file.originalname}`);
    await fs.promises.rename(req.file.path, targetPath);
    const url = `/uploads/${path.basename(targetPath)}`;
    res.json({ url });
  } catch (err) {
    next(err);
  }
};
