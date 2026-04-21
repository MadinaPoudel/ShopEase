import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axios.js";
import ProductCard from "../components/ProductCard.jsx";
import { motion } from "framer-motion";

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

export default function VendorProfilePage() {
  const { id } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ["vendor-profile", id],
    queryFn: async () => {
      const { data } = await api.get(`/vendors/${id}`);
      return data;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 py-10">
        <div className="h-32 rounded-2xl bg-gray-100 shadow" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen px-4 py-10 text-center text-sm text-gray-500">
        Vendor not found.
      </div>
    );
  }

  const vendorName = data.vendor.shopName || data.vendor.userId.name;
  const products = data.products ?? [];

  return (
    <main className="space-y-10 px-4 py-10">
      <section className="mx-auto max-w-5xl space-y-6 rounded-3xl border border-gray-200 bg-white/90 p-8 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Vendor studio</p>
            <h1 className="text-4xl font-semibold text-charcoal">{vendorName}</h1>
            <p className="text-sm text-gray-500">{data.vendor.payoutInfo ?? "Artisan atelier"}</p>
          </div>
          <Link
            to="/chat"
            className="rounded-full border border-gold px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
          >
            Send a message
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <motion.div whileHover={{ translateY: -2 }} className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Products</p>
            <p className="text-2xl font-semibold text-charcoal">{products.length}</p>
          </motion.div>
          <motion.div whileHover={{ translateY: -2 }} className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Rating</p>
            <p className="text-2xl font-semibold text-charcoal">{data.vendor.rating ?? "4.9"}</p>
            <p className="text-xs text-gray-500">based on reviews</p>
          </motion.div>
          <motion.div whileHover={{ translateY: -2 }} className="rounded-2xl border border-gray-100 bg-white p-4 text-center shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Latest sale</p>
            <p className="text-2xl font-semibold text-charcoal">{formatCurrency(data.vendor.lastSale ?? 0)}</p>
          </motion.div>
        </div>
        <div className="space-y-3 rounded-3xl border border-gray-200 bg-gray-50 p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Philosophy</p>
          <p className="text-sm text-gray-600">{data.vendor.description ?? "Crafted in small batches for discerning clients."}</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Collections</p>
            <h2 className="text-3xl font-semibold text-charcoal">Shop {vendorName}</h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-gold underline">
            Back to shop
          </Link>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </main>
  );
}
