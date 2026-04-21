import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";
import {
  bootstrapAdmin,
  getAdminDashboard,
  listVendors,
  updateVendorStatus,
  blockUser,
  unblockUser,
  listUsers,
} from "../controllers/adminController.js";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { adminReport } from "../controllers/reportController.js";

const router = express.Router();

router.post("/bootstrap", bootstrapAdmin);

router.use(authMiddleware, allowRoles("admin"));

router.get("/dashboard", getAdminDashboard);
router.get("/vendors", listVendors);
router.get("/users", listUsers);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);
router.patch("/vendors/:vendorId/status", updateVendorStatus);
router.patch("/users/:id/block", blockUser);
router.patch("/users/:id/unblock", unblockUser);
router.get("/reports", adminReport);

export default router;
