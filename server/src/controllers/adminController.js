import bcrypt from "bcrypt";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";
import VendorProfile from "../models/VendorProfile.js";

const getDateKey = (date) => date.toISOString().split("T")[0];

export const bootstrapAdmin = async (req, res, next) => {
  try {
    const token = req.headers["x-admin-token"];
    if (token !== process.env.ADMIN_BOOTSTRAP_TOKEN) {
      return next({ status: 401, message: "Invalid bootstrap token" });
    }
    const { name, email, password } = req.body;
    if (await User.findOne({ email })) {
      return next({ status: 400, message: "Email already exists" });
    }
    const admin = await User.create({
      name,
      email,
      role: "admin",
      passwordHash: await bcrypt.hash(password, 12),
    });
    res.status(201).json({ message: "Admin account created", adminId: admin._id });
  } catch (err) {
    next(err);
  }
};

export const getAdminDashboard = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalVendors = await User.countDocuments({ role: "vendor" });
    const totalSalesAgg = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totals.grandTotal" } } },
    ]);
    const totalSales = totalSalesAgg[0]?.total ?? 0;

    const startOfYear = new Date(new Date().getFullYear(), 0, 1);
    const orders = await Order.find({ createdAt: { $gte: startOfYear } });
    const salesMap = {};
    const vendorMap = {};
    const productMap = {};

    for (const order of orders) {
      order.orderItems.forEach((item) => {
        const vendorId = item.vendorId?.toString();
        const amount = item.priceSnapshot * item.qty;
        const dateKey = getDateKey(order.createdAt);
        salesMap[dateKey] = (salesMap[dateKey] ?? 0) + amount;
        if (vendorId) {
          vendorMap[vendorId] = (vendorMap[vendorId] ?? 0) + amount;
        }
        productMap[item.titleSnapshot] = (productMap[item.titleSnapshot] ?? 0) + amount;
      });
    }

    const dailySalesRaw = Object.entries(salesMap).sort(([a], [b]) => a.localeCompare(b));
    const dailySales = dailySalesRaw.slice(-7).map(([date, sales]) => ({ date, sales }));

    const vendorEntries = Object.entries(vendorMap).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const vendorIds = vendorEntries.map(([id]) => id);
    const vendors = await User.find({ _id: { $in: vendorIds } });
    const vendorNameMap = vendors.reduce((acc, vendor) => {
      acc[vendor._id.toString()] = vendor.name;
      return acc;
    }, {});

    const topVendors = vendorEntries.map(([id, total]) => ({
      vendorId: id,
      vendorName: vendorNameMap[id] ?? "Vendor",
      total,
    }));

    const topProducts = Object.entries(productMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, total]) => ({ label, total }));

    const recentProducts = await Product.find().sort({ createdAt: -1 }).limit(4);

    res.json({
      totalUsers,
      totalVendors,
      totalSales,
      dailySales,
      topVendors,
      topProducts,
      recentProducts,
    });
  } catch (err) {
    next(err);
  }
};

export const listVendors = async (req, res, next) => {
  try {
    const vendors = await VendorProfile.find().populate("userId", "name email");
    res.json(vendors);
  } catch (err) {
    next(err);
  }
};

export const listUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("name email phone role isBlocked createdAt");
    res.json(users);
  } catch (err) {
    next(err);
  }
};

export const updateVendorStatus = async (req, res, next) => {
  try {
    const { vendorId } = req.params;
    const { status } = req.body;
    const profile = await VendorProfile.findById(vendorId).populate("userId");
    if (!profile) return res.status(404).json({ message: "Vendor not found" });
    profile.status = status;
    await profile.save();
    if (status === "approved") {
      profile.userId.role = "vendor";
      profile.userId.tokenVersion += 1;
      await profile.userId.save();
    }
    res.json(profile);
  } catch (err) {
    next(err);
  }
};

export const blockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = true;
    await user.save();
    res.json({ message: "User blocked" });
  } catch (err) {
    next(err);
  }
};

export const unblockUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    user.isBlocked = false;
    await user.save();
    res.json({ message: "User unblocked" });
  } catch (err) {
    next(err);
  }
};
