import express from "express";
import {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.get("/", listProducts);
router.get("/:id", getProduct);
router.post("/", authMiddleware, allowRoles("vendor", "admin"), createProduct);
router.patch("/:id", authMiddleware, allowRoles("vendor", "admin"), updateProduct);
router.delete("/:id", authMiddleware, allowRoles("vendor", "admin"), deleteProduct);

export default router;
