import express from "express";
import {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderStatus,
  listVendorOrders,
  listAllOrders,
} from "../controllers/orderController.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";

const router = express.Router();

router.post("/", authMiddleware, allowRoles("user"), createOrder);
router.get("/my", authMiddleware, allowRoles("user"), getUserOrders);
router.get("/vendor/all", authMiddleware, allowRoles("vendor"), listVendorOrders);
router.get("/", authMiddleware, allowRoles("admin"), listAllOrders);
router.get("/:id", authMiddleware, getOrderById);
router.patch("/:id/status", authMiddleware, allowRoles("vendor", "admin"), updateOrderStatus);

export default router;
