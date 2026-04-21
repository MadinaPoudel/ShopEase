import ExcelJS from "exceljs";
import Order from "../models/Order.js";
import User from "../models/User.js";

const rangeMap = {
  daily: 1,
  monthly: 30,
  yearly: 365,
};

const createWorkbook = async (rows, sheetName, columns) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName);
  sheet.columns = columns;
  rows.forEach((row) => sheet.addRow(row));
  sheet.autoFilter = { from: "A1", to: "E1" };
  return workbook;
};

const buildDateFilter = (range) => {
  const days = rangeMap[range] ?? 30;
  const start = new Date();
  start.setDate(start.getDate() - days + 1);
  return start;
};

const sendWorkbook = async (res, workbook, filename) => {
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", `attachment; filename=${filename}`);
  await workbook.xlsx.write(res);
  res.end();
};

export const vendorReport = async (req, res, next) => {
  try {
    const range = req.query.range ?? "monthly";
    const startDate = buildDateFilter(range);
    const orders = await Order.find({
      "orderItems.vendorId": req.user._id,
      createdAt: { $gte: startDate },
    }).sort({ createdAt: -1 });

    const rows = orders.map((order) => {
      const vendorSubtotal = order.orderItems
        .filter((item) => item.vendorId.equals(req.user._id))
        .reduce((sum, item) => sum + item.priceSnapshot * item.qty, 0);
      return {
        date: order.createdAt.toISOString(),
        orderId: order._id.toString(),
        status: order.status,
        grandTotal: order.totals.grandTotal ?? 0,
        vendorTotal: vendorSubtotal,
      };
    });

    const workbook = await createWorkbook(
      rows,
      "Vendor sales",
      [
        { header: "Date", key: "date", width: 20 },
        { header: "Order", key: "orderId", width: 36 },
        { header: "Status", key: "status", width: 16 },
        { header: "Grand Total", key: "grandTotal", width: 16 },
        { header: "Vendor Total", key: "vendorTotal", width: 16 },
      ]
    );
    await sendWorkbook(res, workbook, `vendor-sales-${range}.xlsx`);
  } catch (err) {
    next(err);
  }
};

export const adminReport = async (req, res, next) => {
  try {
    const range = req.query.range ?? "monthly";
    const startDate = buildDateFilter(range);
    const vendorId = req.query.vendorId;
    const filter = {
      createdAt: { $gte: startDate },
    };
    if (vendorId) {
      filter["orderItems.vendorId"] = vendorId;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    const vendorIds = [...new Set(orders.flatMap((order) => order.orderItems.map((item) => item.vendorId.toString())))];
    const vendors = await User.find({ _id: { $in: vendorIds } });
    const vendorMap = vendors.reduce((acc, vendor) => acc.set(vendor._id.toString(), vendor.name), new Map());

    const rows = [];
    orders.forEach((order) => {
      order.orderItems.forEach((item) => {
        rows.push({
          date: order.createdAt.toISOString(),
          orderId: order._id.toString(),
          vendor: vendorMap.get(item.vendorId.toString()) ?? "Unknown vendor",
          product: item.titleSnapshot,
          qty: item.qty,
          total: item.priceSnapshot * item.qty,
        });
      });
    });

    const workbook = await createWorkbook(
      rows,
      "Admin sales",
      [
        { header: "Date", key: "date", width: 20 },
        { header: "Order", key: "orderId", width: 36 },
        { header: "Vendor", key: "vendor", width: 30 },
        { header: "Product", key: "product", width: 28 },
        { header: "Qty", key: "qty", width: 10 },
        { header: "Amount", key: "total", width: 16 },
      ]
    );
    await sendWorkbook(res, workbook, `admin-sales-${range}.xlsx`);
  } catch (err) {
    next(err);
  }
};
