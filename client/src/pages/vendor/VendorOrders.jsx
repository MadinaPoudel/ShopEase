import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios.js";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export default function VendorOrders() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["vendor-orders"],
    queryFn: async () => {
      const { data } = await api.get("/orders/vendor/all");
      return data;
    },
  });

  const statusCounts = useMemo(() => {
    return orders.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] ?? 0) + 1;
        return acc;
      },
      { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 }
    );
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (!search) return orders;
    return orders.filter((order) => order._id.includes(search));
  }, [orders, search]);

  const handleStatus = async (orderId, status) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status });
      toast.success("Status updated");
      queryClient.invalidateQueries(["vendor-orders"]);
    } catch {
      toast.error("Unable to update status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {["pending", "processing", "shipped", "delivered", "cancelled"].map((key) => (
          <motion.div key={key} whileHover={{ translateY: -2 }} className="rounded-3xl border border-gray-100 bg-white/90 p-4 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{key}</p>
            <p className="text-2xl font-semibold text-charcoal">{statusCounts[key]}</p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search order ID"
            className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
          <button
            onClick={() => queryClient.invalidateQueries(["vendor-orders"])}
            className="rounded-full border border-gray-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Refresh
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">Order</th>
                <th className="px-3 py-2">Items</th>
                <th className="px-3 py-2">Total</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Control</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(isLoading ? Array.from({ length: 4 }) : filteredOrders).map((order, index) => (
                <tr key={order?._id ?? index} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-semibold text-charcoal">{order?._id?.slice(-6) ?? <span className="text-gray-400">Loading</span>}</td>
                  <td className="px-3 py-3 text-gray-600">{order?.orderItems.length ?? 0}</td>
                  <td className="px-3 py-3 text-sm font-semibold">₹{order?.totals?.grandTotal ?? "—"}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${statusStyles[order?.status]}`}>
                      {order?.status ?? "—"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={order?.status ?? ""}
                      onChange={(event) => handleStatus(order._id, event.target.value)}
                      className="rounded-full border border-gray-300 px-3 py-1 text-xs uppercase tracking-[0.3em]"
                    >
                      {Object.keys(statusStyles).map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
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
