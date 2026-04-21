import Product from "../models/Product.js";

const applyFilters = (query) => {
  const filter = {};
  if (query.search) {
    filter.$text = { $search: query.search };
  }
  if (query.category) filter.categoryId = query.category;
  if (query.vendor) filter.vendorId = query.vendor;
  if (query.metal) filter.metalType = query.metal;
  if (query.purity) filter.purity = query.purity;
  if (query.stone) filter.stoneType = query.stone;
  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice) filter.price.$gte = Number(query.minPrice);
    if (query.maxPrice) filter.price.$lte = Number(query.maxPrice);
  }
  if (query.featured) filter.isFeatured = query.featured === "true";
  return filter;
};

export const listProducts = async (req, res, next) => {
  try {
    const { page = 1, limit = 12, sort = "createdAt" } = req.query;
    const filter = applyFilters(req.query);
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate("categoryId", "name slug")
      .sort({ [sort]: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit));
    res.json({ items: products, total, page: Number(page), limit: Number(limit) });
  } catch (err) {
    next(err);
  }
};

export const getProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("categoryId", "name slug")
      .populate("vendorId", "name avatarUrl");
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const payload = { ...req.body, vendorId: req.user._id };
    const product = await Product.create(payload);
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.vendorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }
    Object.assign(product, req.body);
    await product.save();
    res.json(product);
  } catch (err) {
    next(err);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    if (product.vendorId.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }
    await product.deleteOne();
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
