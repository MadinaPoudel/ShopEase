import Product from "../models/Product.js";
import VendorProfile from "../models/VendorProfile.js";
import User from "../models/User.js";

export const getVendorProfile = async (req, res, next) => {
  try {
    const { vendorId } = req.params;
    let profile = await VendorProfile.findOne({ userId: vendorId }).populate("userId", "name email avatarUrl shopName");
    const user = await User.findById(vendorId).select("name email avatarUrl");
    if (!profile && !user) return res.status(404).json({ message: "Vendor not found" });
    if (!profile && user) {
      profile = {
        userId: user,
        shopName: user.name,
      };
    }
    const products = await Product.find({ vendorId }).sort({ createdAt: -1 }).limit(12);
    res.json({
      vendor: profile,
      products,
    });
  } catch (err) {
    next(err);
  }
};
