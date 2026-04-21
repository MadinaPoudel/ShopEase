import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  titleSnapshot: String,
  priceSnapshot: Number,
  qty: Number,
  imageSnapshot: String,
});

const addressSnapshotSchema = new mongoose.Schema({
  fullName: String,
  phone: String,
  street: String,
  city: String,
  province: String,
  country: String,
});

const statusHistorySchema = new mongoose.Schema({
  status: String,
  updatedAt: { type: Date, default: Date.now },
});

const orderSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    orderItems: [orderItemSchema],
    shippingAddress: addressSnapshotSchema,
    paymentMethod: {
      type: String,
      enum: ["COD", "KHALTI", "ESEWA"],
      default: "COD",
    },
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "pending" },
    status: {
      type: String,
      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],
      default: "pending",
    },
    statusHistory: [statusHistorySchema],
    totals: {
      itemsTotal: Number,
      shippingCost: Number,
      grandTotal: Number,
    },
  },
  { timestamps: true }
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
