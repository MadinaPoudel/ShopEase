import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios.js";
import { useAuthStore } from "../../store/useAuthStore.js";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

const statusBadge = (stock) =>
  stock > 50 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800";

const StatCard = ({ label, value }) => (
  <div className="rounded-3xl border border-gray-100 bg-white/90 p-5 shadow-sm">
    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{label}</p>
    <p className="text-2xl font-semibold text-charcoal">{value}</p>
  </div>
);

export default function VendorProducts() {
  const user = useAuthStore((state) => state.user);
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: result = { items: [], total: 0 }, isLoading } = useQuery({
    queryKey: ["vendor-products"],
    queryFn: async () => {
      const { data } = await api.get("/products", { params: { vendor: user?._id } });
      return data;
    },
    enabled: !!user,
  });

  const lowStock = result.items.filter((product) => product.stock < 20).length;
  const featured = result.items.filter((product) => product.isFeatured).length;

  const filteredProducts = useMemo(() => {
    if (!search) return result.items;
    return result.items.filter((product) =>
      product.title.toLowerCase().includes(search.toLowerCase())
    );
  }, [result.items, search]);

  const handleRefresh = () => {
    queryClient.invalidateQueries(["vendor-products"]);
    toast.success("Refreshed");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-charcoal">My Portfolio</h2>
          <p className="text-sm text-gray-500">Managed by you</p>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            onClick={handleRefresh}
            whileHover={{ scale: 1.03 }}
            className="rounded-full border border-gray-300 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Refresh
          </motion.button>
          <motion.button
            onClick={() => navigate("/vendor/products/new")}
            whileHover={{ scale: 1.03 }}
            className="rounded-full border border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
          >
            Add Product
          </motion.button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Products" value={result.total} />
        <StatCard label="Featured" value={featured} />
        <StatCard label="Low stock" value={lowStock} />
        <StatCard label="Search" value={search ? `Filtering "${search}"` : "Idle"} />
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search product title"
            className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">Title</th>
                <th className="px-3 py-2">Metal</th>
                <th className="px-3 py-2">Price</th>
                <th className="px-3 py-2">Stock</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(isLoading ? Array.from({ length: 4 }) : filteredProducts).map((product, index) => (
                <tr key={product?._id ?? index} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-semibold text-charcoal">{product?.title ?? <span className="text-gray-400">Loading</span>}</td>
                  <td className="px-3 py-3 text-xs uppercase tracking-[0.3em] text-gray-500">{product?.metalType ?? "—"}</td>
                  <td className="px-3 py-3 text-sm font-semibold">₹{product?.discountPrice ?? product?.price ?? "—"}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${statusBadge(product?.stock)}`}>
                      {product?.stock ?? 0} left
                    </span>
                  </td>
                  <td className="px-3 py-3 space-x-2">
                    <motion.button
                      onClick={() => navigate(`/vendor/products/new?edit=${product._id}`)}
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-charcoal px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em]"
                    >
                      Edit
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-red-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-red-600"
                    >
                      Archive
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
