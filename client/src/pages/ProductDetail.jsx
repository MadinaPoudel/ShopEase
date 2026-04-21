import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axios.js";
import { useCartStore } from "../store/useCartStore.js";
import toast from "react-hot-toast";
import { motion } from "framer-motion";

const baseImageUrl = import.meta.env.VITE_API_URL ?? "http://localhost:5000";
const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80";

const normalizeImage = (value) => {
  if (!value) return DEFAULT_PRODUCT_IMAGE;
  if (value.startsWith("http")) return value;
  if (value.startsWith("/")) return `${baseImageUrl}${value}`;
  if (value.startsWith("uploads/") || value.startsWith("uploads\\")) return `${baseImageUrl}/${value}`;
  return value;
};

const fetchProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  return data;
};

const specList = [
  ["Metal", "metalType"],
  ["Purity", "purity"],
  ["Stone", "stoneType"],
  ["Weight (g)", "weightGrams"],
  ["Size", "size"],
  ["Making Charges", "makingCharges"],
];

export default function ProductDetail() {
  const { id } = useParams();
  const [message, setMessage] = useState("");
  const addItem = useCartStore((state) => state.addItem);
  const { data: product, isLoading } = useQuery({
    queryKey: ["product", id],
    queryFn: () => fetchProduct(id),
    enabled: !!id,
  });

  const vendorId = typeof product?.vendorId === "string" ? product.vendorId : product?.vendorId?._id;

  const { data: vendorData } = useQuery({
    queryKey: ["vendor-profile", vendorId],
    queryFn: async () => {
      const { data } = await api.get(`/vendors/${vendorId}`);
      return data;
    },
    enabled: Boolean(vendorId),
  });

  if (isLoading || !product) {
    return (
      <div className="min-h-screen px-4 py-20">
        <div className="skeleton h-64 w-full animate-pulse rounded-3xl bg-gray-200" />
      </div>
    );
  }

  const imageSrc = normalizeImage(product.images?.[0]);
  const vendorName = vendorData?.vendor?.shopName || vendorData?.vendor?.userId?.name;

  const sendMessageToVendor = async () => {
    if (!message.trim()) return toast.error("Write a message");
    try {
      await api.post("/messages", { receiverId: product.vendorId, text: message });
      toast.success("Message sent");
      setMessage("");
    } catch {
      toast.error("Could not send message");
    }
  };

  return (
    <main className="max-w-6xl mx-auto space-y-10 px-4 py-10 lg:grid lg:grid-cols-[1fr,0.85fr] lg:gap-10">
      <section className="space-y-6">
        <div className="rounded-3xl border border-gray-200 bg-white p-4 shadow-xl">
          <img src={imageSrc} alt={product.title} className="h-[520px] w-full rounded-3xl object-cover" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-gray-200 bg-white/80 p-6 shadow-lg"
        >
          <h2 className="text-lg font-semibold text-gray-500">Specification</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {specList.map(([label, key]) => (
              <div key={label} className="flex items-center justify-between text-sm text-gray-600">
                <span>{label}</span>
                <span className="font-semibold text-charcoal">{product[key] ?? (key === "stoneType" ? "None" : "—")}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="space-y-6">
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Signature design</p>
          <h1 className="text-4xl font-semibold text-charcoal">{product.title}</h1>
          <p className="text-sm text-gray-500">{product.brand} • {product.gender}</p>
        </div>

        <div className="space-y-4 rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-gray-500">Price</p>
              <p className="text-4xl font-semibold text-charcoal">₹{product.discountPrice ?? product.price}</p>
            </div>
            <span className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-700">
              {product.authenticityBadge ? "Authenticated" : "Quality checked"}
            </span>
          </div>
          <p className="text-sm text-gray-600">{product.description}</p>
          <div className="flex items-center justify-between gap-4">
            <button
              onClick={() =>
                addItem({
                  productId: product._id,
                  quantity: 1,
                  title: product.title,
                  price: product.discountPrice ?? product.price,
                  image: normalizeImage(product.images?.[0]),
                })
              }
              className="flex-1 rounded-full bg-charcoal px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
            >
              Add to Cart
            </button>
            <span className="text-sm text-gray-500">{product.stock} pieces left</span>
          </div>
        </div>

        <div className="space-y-4 rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Seller</p>
              <p className="text-xl font-semibold text-charcoal">{vendorName}</p>
              <p className="text-sm text-gray-500">{vendorData?.vendor?.payoutInfo ?? "Trusted partner"}</p>
            </div>
            <Link
              to={`/vendors/${vendorId}`}
              className="rounded-full border border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
            >
              View profile
            </Link>
          </div>
          <div className="space-y-2 rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4">
            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask the vendor a question"
              className="w-full rounded-2xl border border-gray-200 px-4 py-3 text-sm"
            />
            <button
              onClick={sendMessageToVendor}
              className="w-full rounded-full border border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold"
            >
              Send message
            </button>
          </div>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-400">Live chat</p>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Expect reply within minutes</p>
          </div>
        </div>
      </section>
    </main>
  );
}
