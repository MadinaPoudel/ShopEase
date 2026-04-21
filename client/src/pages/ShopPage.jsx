import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";

const presets = {
  metals: ["gold", "silver", "platinum"],
  purities: ["18K", "22K", "24K"],
  prices: ["500", "2000", "5000"],
};

export default function ShopPage() {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 12,
    sort: "createdAt",
  });

  const { data, isFetching } = useQuery({
    queryKey: ["products", filters],
    queryFn: async () => {
      const { data } = await api.get("/products", { params: filters });
      return data;
    },
    keepPreviousData: true,
  });

  const products = data?.items ?? [];
  const total = data?.total ?? 0;
  const totalPages = useMemo(() => Math.ceil(total / (filters.limit ?? 12)), [filters.limit, total]);

  const updateFilter = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value, page: 1 }));
  };

  return (
    <main className="space-y-10 bg-[#f6f1eb] px-4 py-10">
      <section className="rounded-3xl border border-gray-200 bg-white/90 p-8 shadow-lg">
        <div className="grid gap-6 lg:grid-cols-[0.8fr,1.2fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-gray-500">Shop</p>
            <h1 className="mt-2 text-3xl font-semibold text-charcoal">Heirloom pieces, jewel-toned stories.</h1>
            <p className="mt-3 text-sm text-gray-500">
              Filter by metal, purity, stone, or budget and find your next celebration-ready design.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                onClick={() => updateFilter("sort", "-price")}
                className="rounded-full border border-gold px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
              >
                High
                 to Low
              </button>
              <button
                onClick={() => updateFilter("sort", "createdAt")}
                className="rounded-full border border-charcoal px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
              >
                Latest
              </button>
            </div>
          </div>
          <div className="rounded-3xl border border-gray-200 bg-black/5 p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Quick filters</p>
            <div className="mt-3 grid gap-3">
              <div className="flex flex-wrap gap-2">
                {presets.metals.map((option) => (
                  <button
                    key={option}
                    onClick={() => updateFilter("metal", option)}
                    className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.3em] ${
                      filters.metal === option ? "border-gold text-charcoal" : "border-gray-200 text-gray-500"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.purities.map((option) => (
                  <button
                    key={option}
                    onClick={() => updateFilter("purity", option)}
                    className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.3em] ${
                      filters.purity === option ? "border-gold text-charcoal" : "border-gray-200 text-gray-500"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                {presets.prices.map((value) => (
                  <button
                    key={value}
                    onClick={() => updateFilter("maxPrice", value)}
                    className="rounded-full border border-gray-200 px-3 py-1 text-xs uppercase tracking-[0.3em] text-gray-500"
                  >
                    ≤ ₹{value}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-lg lg:grid-cols-[280px,1fr]">
        <aside className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-xs uppercase tracking-[0.3em] text-gray-500">Jewelry filters</h3>
            <div className="flex flex-wrap gap-2">
              {["diamond", "ruby", "emerald", "none"].map((stone) => (
                <button
                  key={stone}
                  onClick={() => updateFilter("stone", stone)}
                  className={`rounded-xl border px-3 py-1 text-xs font-semibold ${
                    filters.stone === stone ? "border-gold text-charcoal" : "border-gray-200 text-gray-500"
                  }`}
                >
                  {stone}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Price max</label>
            <input
              type="number"
              placeholder="Set budget"
              value={filters.maxPrice ?? ""}
              onChange={(event) => updateFilter("maxPrice", event.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Sort</label>
            <select
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="w-full rounded-2xl border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="createdAt">Newest</option>
              <option value="price">Price (High-Low)</option>
              <option value="-price">Price (Low-High)</option>
            </select>
          </div>
        </aside>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-charcoal">Earrings, necklaces, and more</h2>
            <p className="text-sm text-gray-500">{total} pieces</p>
          </div>
          <motion.div layout className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {isFetching && !products.length
              ? Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="h-64 animate-pulse rounded-3xl bg-gray-100" />
                ))
              : products.map((product) => <ProductCard key={product._id} product={product} />)}
          </motion.div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                className="rounded-full border border-gray-300 px-4 py-2 disabled:opacity-40"
                disabled={filters.page <= 1}
              >
                Previous
              </button>
              <button
                onClick={() => setFilters((prev) => ({ ...prev, page: Math.min(totalPages || 1, prev.page + 1) }))}
                className="rounded-full border border-gray-300 px-4 py-2"
              >
                Next
              </button>
            </div>
            <span>
              Page {filters.page} of {totalPages || 1}
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
