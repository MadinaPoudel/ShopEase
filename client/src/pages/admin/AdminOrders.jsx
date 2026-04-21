import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  paid: "bg-blue-100 text-blue-800",
  processing: "bg-slate-100 text-slate-800",
  shipped: "bg-indigo-100 text-indigo-700",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700",
};

const badge = (status) => statusStyles[status?.toLowerCase()] ?? "bg-gray-100 text-gray-700";

const StatCard = ({ label, value, icon }) => (
  <motion.div
    whileHover={{ translateY: -4 }}
    className="flex items-center gap-3 rounded-3xl border border-gray-100 bg-white/80 p-5 shadow-sm transition"
  >
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/20 text-gold text-xl">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-charcoal">{value}</p>
    </div>
  </motion.div>
);

export default function AdminOrders() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: async () => {
      const { data } = await api.get("/orders", { params: { limit: 20 } });
      return data ?? [];
    },
  });

  const totalOrders = orders.length;
  const pending = orders.filter((order) => order.status === "pending").length;
  const delivered = orders.filter((order) => order.status === "delivered").length;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesFilter = filter === "all" ? true : order.status === filter;
      const matchesSearch = search ? order._id.includes(search) : true;
      return matchesFilter && matchesSearch;
    });
  }, [orders, filter, search]);

  const handleChangeStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}`, { status });
      toast.success("Order status updated");
      queryClient.invalidateQueries(["admin-orders"]);
    } catch {
      toast.error("Unable to update order");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Total Orders" value={totalOrders} icon="🧾" />
        <StatCard label="Pending" value={pending} icon="⌛" />
        <StatCard label="Delivered" value={delivered} icon="🚚" />
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-3">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search ID"
              className="w-full max-w-xs rounded-2xl border border-gray-200 px-4 py-2 text-sm"
            />
            <select
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm"
            >
              <option value="all">All statuses</option>
              {Object.keys(statusStyles).map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={() => toast.info("Download pending report...")}
            className="rounded-full border border-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Export Excel
          </button>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">Order ID</th>
                <th className="px-3 py-2">Customer</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(isLoading ? Array.from({ length: 4 }) : filteredOrders).map((order, index) => (
                <tr key={order?._id ?? index} className="hover:bg-gray-50 transition">
                  <td className="px-3 py-3 font-semibold text-charcoal">{order?._id?.slice(-6) ?? <span className="text-gray-400">Loading</span>}</td>
                  <td className="px-3 py-3 text-gray-600">{order?.userId?.name ?? "Anonymous"}</td>
                  <td className="px-3 py-3 text-sm font-semibold">₹{order?.totals?.grandTotal ?? "—"}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badge(order?.status)}`}>
                      {order?.status ?? "Unknown"}
                    </span>
                  </td>
                  <td className="px-3 py-3 flex flex-wrap gap-2">
                    <motion.button
                      onClick={() => handleChangeStatus(order._id, "processing")}
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-blue-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-blue-600"
                    >
                      Mark Processing
                    </motion.button>
                    <motion.button
                      onClick={() => handleChangeStatus(order._id, "delivered")}
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-green-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-green-600"
                    >
                      Mark Delivered
                    </motion.button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
