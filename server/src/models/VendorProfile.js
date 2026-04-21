import mongoose from "mongoose";

const vendorProfileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  shopName: { type: String, required: true },
  shopLogoUrl: String,
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  commissionRate: Number,
  payoutInfo: String,
});

export default mongoose.models.VendorProfile || mongoose.model("VendorProfile", vendorProfileSchema);
