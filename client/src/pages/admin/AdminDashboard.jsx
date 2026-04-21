import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../api/axios.js";
import toast from "react-hot-toast";
import { useAuth } from "../../hooks/useAuth.js";

const fetchAdminDashboard = async () => {
  const { data } = await api.get("/admin/dashboard");
  return data;
};

const fetchProducts = async () => {
  const { data } = await api.get("/products", { params: { limit: 12 } });
  return data.items ?? [];
};

const fetchOrders = async () => {
  const { data } = await api.get("/orders", { params: { limit: 10 } });
  return data ?? [];
};

const fetchCategories = async () => {
  const { data } = await api.get("/categories");
  return data ?? [];
};

const badgeClasses = {
  pending: "bg-amber-100 text-amber-800",
  processing: "bg-blue-100 text-blue-800",
  shipped: "bg-slate-100 text-slate-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

const statusLabel = (status) => badgeClasses[status?.toLowerCase()] ?? "bg-gray-100 text-gray-700";

const ActionPill = ({ label, icon, onClick, className = "" }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-2 rounded-full border border-gold/50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-white ${className}`}
  >
    <span className="text-lg">{icon}</span>
    {label}
  </button>
);

const StatCard = ({ label, value, icon }) => (
  <div className="group relative flex items-start gap-3 rounded-3xl border border-gray-100 bg-white/90 p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/10 text-2xl text-gold transition group-hover:bg-gold group-hover:text-white">
      {icon}
    </span>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{label}</p>
      <p className="text-3xl font-semibold text-charcoal">{value}</p>
    </div>
  </div>
);

const TabButton = ({ label, active, onClick }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale: 1.01 }}
    className="relative px-4 py-2 text-sm font-semibold uppercase tracking-[0.3em] text-gray-500 transition"
  >
    {label}
    <span
      className="absolute inset-x-0 -bottom-1 h-0.5 bg-gold transition"
      style={{ opacity: active ? 1 : 0 }}
    />
  </motion.button>
);

const SectionHeader = ({ title, subtitle }) => (
  <div className="flex items-center justify-between">
    <div>
      <h3 className="text-xl font-semibold text-charcoal">{title}</h3>
      {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
    </div>
  </div>
);

const Modal = ({ open, title, onClose, children }) => (
  <AnimatePresence>
    {open && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur"
      >
        <motion.div
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -20, opacity: 0 }}
          className="w-full max-w-2xl rounded-3xl border border-gray-200 bg-white p-6 shadow-2xl"
        >
          <header className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.4em] text-gray-400">{title}</p>
            </div>
            <button onClick={onClose} className="text-sm font-semibold text-gray-600 hover:text-charcoal">
              Close
            </button>
          </header>
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

const renderTableRowActions = (item, type, setModal) => (
  <div className="flex gap-2">
    <motion.button
      onClick={() => setModal({ type, item })}
      whileHover={{ scale: 1.05 }}
      className="rounded-full border border-gold px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-gold transition hover:bg-gold hover:text-white"
    >
      Edit
    </motion.button>
    <motion.button
      whileHover={{ scale: 1.05 }}
      className="rounded-full border border-red-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-red-600 transition hover:bg-red-600 hover:text-white"
    >
      Delete
    </motion.button>
  </div>
);

export default function AdminDashboard() {
  const { logout } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("products");
  const [searchTerms, setSearchTerms] = useState({ products: "", orders: "", categories: "" });
  const [statusFilter, setStatusFilter] = useState({ orders: "all" });
  const [modal, setModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: fetchAdminDashboard,
  });

  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["admin-products"],
    queryFn: fetchProducts,
  });

  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["admin-orders"],
    queryFn: fetchOrders,
  });

  const { data: categories = [], isLoading: loadingCategories } = useQuery({
    queryKey: ["admin-categories"],
    queryFn: fetchCategories,
  });

  const filteredProducts = useMemo(() => {
    if (!searchTerms.products) return products;
    return products.filter((product) =>
      product.title.toLowerCase().includes(searchTerms.products.toLowerCase())
    );
  }, [products, searchTerms.products]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) =>
      (searchTerms.orders
        ? order._id.includes(searchTerms.orders) ||
          order.status?.toLowerCase().includes(searchTerms.orders.toLowerCase())
        : true) &&
      (statusFilter.orders === "all" ? true : order.status === statusFilter.orders)
    );
  }, [orders, searchTerms.orders, statusFilter.orders]);

  const filteredCategories = useMemo(() => {
    if (!searchTerms.categories) return categories;
    return categories.filter((category) =>
      category.name.toLowerCase().includes(searchTerms.categories.toLowerCase())
    );
  }, [categories, searchTerms.categories]);

  const chartData = data?.dailySales ?? [];

  const handleCreateNew = (target) => {
    toast(`${target} creation is handled in dedicated views`);
  };

  const handleModalSubmit = (event) => {
    event.preventDefault();
    toast.success("Changes saved (UI only)");
    setModal(null);
    queryClient.invalidateQueries(["admin-products", "admin-orders", "admin-categories"]);
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Users", value: data?.totalUsers ?? 0, icon: "👤" },
          { label: "Total Vendors", value: data?.totalVendors ?? 0, icon: "🏬" },
          { label: "Total Sales", value: `₹${data?.totalSales ?? 0}`, icon: "💎" },
          { label: "New Categories", value: categories.length, icon: "🗂️" },
        ].map((card) => (
          <StatCard key={card.label} {...card} />
        ))}
      </div>

      <div className="flex items-center justify-between gap-3 rounded-3xl border border-gray-200 bg-white/90 p-4 shadow-sm">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Admin Actions</p>
          <p className="text-lg font-semibold text-charcoal">Manage the ecosystem</p>
        </div>
        <div className="flex items-center gap-2">
          <ActionPill label="Back to Home" icon="←" onClick={() => logout().then(() => window.location.assign("/"))} />
          <ActionPill label="Logout" icon="⎋" onClick={() => logout()} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {[
          { key: "products", title: "Products", description: "Latest additions" },
          { key: "orders", title: "Orders", description: "Critical statuses" },
          { key: "categories", title: "Categories", description: "Admin curated" },
        ].map((tab) => (
          <motion.div
            key={tab.key}
            whileHover={{ scale: 1.01 }}
            className="flex h-full flex-col rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm"
          >
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-charcoal">{tab.title}</h3>
                <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{tab.description}</p>
              </div>
              <button
                onClick={() => {
                  setActiveTab(tab.key);
                  handleCreateNew(tab.title);
                }}
                className="rounded-full border border-gold px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
              >
                View
              </button>
            </div>
            <p className="text-sm text-gray-500">
              {tab.key === "products"
                ? `${products.length} listed`
                : tab.key === "orders"
                ? `${orders.length} recent`
                : `${categories.length} available`}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-4">
            {["products", "orders", "categories"].map((tab) => (
              <TabButton key={tab} label={tab.toUpperCase()} active={activeTab === tab} onClick={() => setActiveTab(tab)} />
            ))}
          </div>
        </div>

        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={searchTerms.products}
                onChange={(event) => setSearchTerms((prev) => ({ ...prev, products: event.target.value }))}
                placeholder="Search products"
                className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
              />
              <button
                onClick={() => handleCreateNew("Product")}
                className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
              >
                + Add Product
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Title</th>
                    <th className="px-3 py-2">Category</th>
                    <th className="px-3 py-2">Stock</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(loadingProducts ? Array.from({ length: 4 }) : filteredProducts).map((product, index) => (
                    <tr key={product?._id ?? index} className="hover:bg-gray-50">
                      <td className="px-3 py-3 font-semibold text-charcoal">{product?._id?.slice(-6) ?? <span className="text-gray-400">Loading</span>}</td>
                      <td className="px-3 py-3 text-gray-600">{product?.title ?? <span className="text-gray-400">--</span>}</td>
                      <td className="px-3 py-3 text-xs uppercase tracking-[0.3em] text-gray-500">
                        {product?.categoryId?.name ?? "Unassigned"}
                      </td>
                      <td className="px-3 py-3 text-sm font-semibold">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${
                            product?.stock > 50 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {product?.stock ?? 0} left
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {product ? renderTableRowActions(product, "product", setModal) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={searchTerms.orders}
                onChange={(event) => setSearchTerms((prev) => ({ ...prev, orders: event.target.value }))}
                placeholder="Search orders"
                className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
              />
              <select
                value={statusFilter.orders}
                onChange={(event) => setStatusFilter((prev) => ({ ...prev, orders: event.target.value }))}
                className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm"
              >
                <option value="all">All statuses</option>
                {["pending", "processing", "shipped", "delivered", "cancelled"].map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Customer</th>
                    <th className="px-3 py-2">Total</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(loadingOrders ? Array.from({ length: 4 }) : filteredOrders).map((order, index) => (
                    <tr key={order?._id ?? index} className="hover:bg-gray-50">
                      <td className="px-3 py-3 font-semibold text-charcoal">{order?._id?.slice(-6) ?? <span className="text-gray-400">Loading</span>}</td>
                      <td className="px-3 py-3 text-gray-600">{order?.userId?.name ?? "Guest"}</td>
                      <td className="px-3 py-3 text-sm font-semibold">₹{order?.totals?.grandTotal ?? "—"}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${statusLabel(order?.status)}`}>
                          {order?.status ?? "Unknown"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {order ? (
                          <div className="flex gap-2 justify-end">
                            <motion.button
                              whileHover={{ scale: 1.05 }}
                              className="rounded-full border border-gold px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
                            >
                              View
                            </motion.button>
                            {renderTableRowActions(order, "order", setModal)}
                          </div>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "categories" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                value={searchTerms.categories}
                onChange={(event) => setSearchTerms((prev) => ({ ...prev, categories: event.target.value }))}
                placeholder="Search categories"
                className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
              />
              <button
                onClick={() => handleCreateNew("Category")}
                className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
              >
                + Add Category
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
                <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
                  <tr>
                    <th className="px-3 py-2">ID</th>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Slug</th>
                    <th className="px-3 py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {(loadingCategories ? Array.from({ length: 4 }) : filteredCategories).map((category, index) => (
                    <tr key={category?._id ?? index} className="hover:bg-gray-50">
                      <td className="px-3 py-3 font-semibold text-charcoal">{category?._id?.slice(-6) ?? <span className="text-gray-400">Loading</span>}</td>
                      <td className="px-3 py-3 text-gray-600">{category?.name ?? "—"}</td>
                      <td className="px-3 py-3 text-xs uppercase tracking-[0.3em] text-gray-500">{category?.slug ?? "—"}</td>
                      <td className="px-3 py-3">{category ? renderTableRowActions(category, "category", setModal) : null}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <SectionHeader title="Approval trend" subtitle="Captured via analytics" />
        <div className="mt-4 h-56">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData.length ? chartData : [{ date: "Mon", sales: 0 }]}>
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => `₹${value}`} />
              <Line type="monotone" dataKey="sales" stroke="#b99058" strokeWidth={3} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Modal open={!!modal} title={`Edit ${modal?.type}`} onClose={() => setModal(null)}>
        <form onSubmit={handleModalSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-gray-600">
              Title / Name
              <input
                defaultValue={modal?.item?.title ?? modal?.item?.name ?? ""}
                className="mt-1 w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm text-gray-600">
              Status / Slug
              <input
                defaultValue={modal?.item?.status ?? modal?.item?.slug ?? ""}
                className="mt-1 w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm"
              />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm text-gray-600">
              Meta 1
              <input className="mt-1 w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm" />
            </label>
            <label className="text-sm text-gray-600">
              Meta 2
              <input className="mt-1 w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm" />
            </label>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">UI only</p>
            <button
              type="submit"
              className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-white"
            >
              Save changes
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
