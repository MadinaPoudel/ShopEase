import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { getIO } from "../socket/io.js";

export const createOrder = async (req, res, next) => {
  try {
    const { orderItems, shippingAddress, paymentMethod, shippingCost = 0 } = req.body;
    if (!orderItems?.length) return res.status(400).json({ message: "Cart is empty" });
    let itemsTotal = 0;
    const items = [];
    for (const item of orderItems) {
      const product = await Product.findById(item.productId);
      if (!product) return res.status(404).json({ message: "Product missing" });
      if (product.stock < item.qty) {
        return res.status(400).json({ message: `Insufficient stock for ${product.title}` });
      }
      item.imageSnapshot = product.images[0] ?? "";
      item.priceSnapshot = product.discountPrice ?? product.price;
      item.titleSnapshot = product.title;
      item.vendorId = product.vendorId;
      item.productId = product._id;
      product.stock -= item.qty;
      await product.save();
      items.push(item);
      itemsTotal += item.priceSnapshot * item.qty;
    }
    const order = await Order.create({
      userId: req.user._id,
      orderItems: items,
      shippingAddress,
      paymentMethod,
      totals: {
        itemsTotal,
        shippingCost,
        grandTotal: itemsTotal + shippingCost,
      },
      statusHistory: [{ status: "pending" }],
    });
    const io = getIO();
    io?.to(req.user._id.toString()).emit("order:new", order);
    const vendorRooms = [...new Set(items.map((item) => item.vendorId.toString()))];
    vendorRooms.forEach((room) => {
      io?.to(room).emit("order:new", order);
    });
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role === "admin" || order.userId.equals(req.user._id)) {
      return res.json(order);
    }
    if (req.user.role === "vendor") {
      const ownsItem = order.orderItems.some((item) => item.vendorId.equals(req.user._id));
      if (ownsItem) return res.json(order);
    }
    res.status(403).json({ message: "Access denied" });
  } catch (err) {
    next(err);
  }
};

export const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found" });
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Status required" });
    order.status = status;
    order.statusHistory.push({ status });
    await order.save();
    const io = getIO();
    io?.to(order.userId.toString()).emit("order:update", order);
    const vendorRooms = [...new Set(order.orderItems.map((item) => item.vendorId.toString()))];
    vendorRooms.forEach((room) => io?.to(room).emit("order:update", order));
    res.json(order);
  } catch (err) {
    next(err);
  }
};

export const listVendorOrders = async (req, res, next) => {
  try {
    const { status } = req.query;
    const match = {
      "orderItems.vendorId": req.user._id,
    };
    if (status) match.status = status;
    const orders = await Order.find(match).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};

export const listAllOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    next(err);
  }
};
