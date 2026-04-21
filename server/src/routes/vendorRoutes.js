import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { allowRoles } from "../middlewares/roleMiddleware.js";
import { getVendorDashboard } from "../controllers/vendorController.js";
import { vendorReport } from "../controllers/reportController.js";

const router = express.Router();

router.use(authMiddleware, allowRoles("vendor"));
router.get("/dashboard", getVendorDashboard);
router.get("/reports/sales", vendorReport);

export default router;
