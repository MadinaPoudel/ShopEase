import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: String,
    price: Number,
    discountPrice: Number,
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    brand: String,
    gender: { type: String, enum: ["men", "women", "unisex"] },
    metalType: { type: String, enum: ["gold", "silver", "platinum"] },
    purity: { type: String, enum: ["18K", "22K", "24K"] },
    stoneType: { type: String, enum: ["diamond", "ruby", "emerald", "none"] },
    weightGrams: Number,
    size: String,
    makingCharges: Number,
    certificationUrl: String,
    authenticityBadge: { type: Boolean, default: false },
    images: [String],
    stock: { type: Number, default: 0 },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    ratingAverage: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

productSchema.index({ title: "text", description: "text" });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
