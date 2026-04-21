import express from "express";
import {
  registerUser,
  registerVendor,
  login,
  refreshToken,
  logout,
  me,
} from "../controllers/authController.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import { registerUserSchema, registerVendorSchema } from "../validators/authSchemas.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/register-user", validateRequest(registerUserSchema), registerUser);
router.post("/register-vendor", validateRequest(registerVendorSchema), registerVendor);
router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.get("/me", authMiddleware, me);

export default router;
