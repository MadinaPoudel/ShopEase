import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import VendorProfile from "../models/VendorProfile.js";
import { buildAccessToken, buildRefreshToken } from "../config/jwt.js";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "none", // allow cross-site cookie for localhost + client
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) return next({ status: 400, message: "Email already registered" });
    const user = await User.create({
      name,
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
    const accessToken = buildAccessToken(user);
    const refreshToken = buildRefreshToken(user);
    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.status(201).json({ user, accessToken });
  } catch (err) {
    next(err);
  }
};

export const registerVendor = async (req, res, next) => {
  try {
    const { shopName, email, password, phone } = req.body;
    if (await User.findOne({ email })) return next({ status: 400, message: "Email already registered" });
    const user = await User.create({
      name: shopName,
      email,
      phone,
      passwordHash: await bcrypt.hash(password, 12),
      role: "vendor",
    });
    await VendorProfile.create({ userId: user._id, shopName });
    res.status(201).json({ message: "Vendor registered, awaiting admin approval." });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user) return next({ status: 400, message: "Invalid credentials" });
    if (user.role === "vendor") {
      const profile = await VendorProfile.findOne({ userId: user._id });
      if (!profile || profile.status !== "approved") {
        return next({ status: 403, message: "Vendor awaiting approval" });
      }
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return next({ status: 400, message: "Invalid credentials" });
    const accessToken = buildAccessToken(user);
    const refreshToken = buildRefreshToken(user);
    res.cookie("refreshToken", refreshToken, cookieOptions);
    res.json({ user, accessToken });
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return next({ status: 401, message: "Refresh required" });
    const payload = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(payload.sub);
    if (!user || user.tokenVersion !== payload.tokenVersion) {
      return next({ status: 401, message: "Refresh invalidated" });
    }
    const accessToken = buildAccessToken(user);
    const refresh = buildRefreshToken(user);
    res.cookie("refreshToken", refresh, cookieOptions);
    res.json({ accessToken });
  } catch (err) {
    next({ status: 401, message: "Refresh failed" });
  }
};

export const logout = (req, res) => {
  res.cookie("refreshToken", "", { ...cookieOptions, maxAge: 0 });
  res.json({ message: "Logged out" });
};

export const me = (req, res) => {
  res.json({ user: req.user });
};
