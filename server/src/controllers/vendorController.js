import Order from "../models/Order.js";
import Product from "../models/Product.js";

export const getVendorDashboard = async (req, res, next) => {
  try {
    const totalProducts = await Product.countDocuments({ vendorId: req.user._id });
    const orders = await Order.find({ "orderItems.vendorId": req.user._id });
    const totals = {
      totalOrders: orders.length,
      todaySales: 0,
      monthSales: 0,
      yearSales: 0,
    };
    const today = new Date();
    const startOfDay = new Date(today);
    startOfDay.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today);
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const startOfYear = new Date(today.getFullYear(), 0, 1);

    const salesMap = {};
    const productTotals = {};

    orders.forEach((order) => {
      const orderDate = order.createdAt;
      order.orderItems
        .filter((item) => item.vendorId.equals(req.user._id))
        .forEach((item) => {
          const amount = item.priceSnapshot * item.qty;
          totals.yearSales += amount;
          if (orderDate >= startOfMonth) totals.monthSales += amount;
          if (orderDate >= startOfDay) totals.todaySales += amount;
          const key = orderDate.toISOString().split("T")[0];
          salesMap[key] = (salesMap[key] ?? 0) + amount;
          productTotals[item.titleSnapshot] = (productTotals[item.titleSnapshot] ?? 0) + amount;
        });
    });

    const dailySales = Object.entries(salesMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([date, sales]) => ({ date, sales }));

    const topProducts = Object.entries(productTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([label, total]) => ({ label, total }));

    res.json({
      totalProducts,
      totalOrders: totals.totalOrders,
      todaySales: totals.todaySales,
      monthSales: totals.monthSales,
      yearSales: totals.yearSales,
      dailySales,
      topProducts,
    });
  } catch (err) {
    next(err);
  }
};
