import express from "express";
import { getVendorProfile } from "../controllers/vendorPublicController.js";

const router = express.Router();

router.get("/:vendorId", getVendorProfile);

export default router;
