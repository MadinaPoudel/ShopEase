import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios.js";

const statusStyles = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-purple-100 text-purple-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-rose-100 text-rose-800",
};

export default function OrdersPage() {
  const [search, setSearch] = useState("");
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["account-orders"],
    queryFn: async () => {
      const { data } = await api.get("/orders/my");
      return data;
    },
  });

  const filtered = useMemo(() => {
    if (!search) return orders;
    return orders.filter((order) => order._id.includes(search));
  }, [orders, search]);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Order tracker</p>
          <h2 className="text-2xl font-semibold text-charcoal">Your timeline</h2>
        </div>
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search order ID"
          className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
        />
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="h-24 rounded-3xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : filtered.length ? (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div key={order._id} className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
              <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="text-sm font-semibold text-charcoal">Order {order._id.slice(-6)}</p>
                  <p className="text-xs uppercase tracking-[0.3em] text-gray-500">
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] ${statusStyles[order.status]}`}>
                  {order.status}
                </span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <p className="text-sm font-semibold text-charcoal">₹{order.totals?.grandTotal ?? 0}</p>
                <p className="text-sm text-gray-500">{order.orderItems.length} items</p>
                <p className="text-sm text-gray-500">Payment: {order.paymentMethod}</p>
              </div>
              {order.statusHistory?.length ? (
                <div className="mt-4 space-y-2">
                  {order.statusHistory.map((entry) => (
                    <div key={entry.status + entry.updatedAt} className="flex items-center justify-between text-xs text-gray-500">
                      <span>{entry.status}</span>
                      <span>{new Date(entry.updatedAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-gray-500">No orders yet. Shop the collections to see your timeline.</p>
      )}
    </section>
  );
}
