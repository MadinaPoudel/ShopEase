import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import {
  getProfile,
  updateProfile,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/userController.js";

const router = express.Router();

router.use(authMiddleware);
router.get("/me", getProfile);
router.put("/me", updateProfile);
router.post("/me/addresses", addAddress);
router.patch("/me/addresses/:addressId", updateAddress);
router.delete("/me/addresses/:addressId", deleteAddress);

export default router;
