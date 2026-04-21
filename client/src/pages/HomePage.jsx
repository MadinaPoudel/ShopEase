import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axios.js";

const fetchFeatured = async () => {
  const { data } = await api.get("/products?featured=true&limit=6");
  return data.items ?? [];
};

const fetchCategories = async () => {
  const { data } = await api.get("/categories");
  return data;
};

export default function HomePage() {
  const { data: featured = [], isLoading } = useQuery({
    queryKey: ["featured-products"],
    queryFn: fetchFeatured,
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["home-categories"],
    queryFn: fetchCategories,
  });

  const highlights = [
    "Curated artisans",
    "Secure payments",
    "Authenticity certified",
    "White glove delivery",
  ];

  return (
    <main className="space-y-16">
      <section className="relative overflow-hidden bg-gradient-to-br from-charcoal via-black to-neutral-900 px-6 py-20 text-white">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="max-w-6xl mx-auto grid gap-8 md:grid-cols-[1.1fr,0.9fr] items-center"
        >
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-[0.4em] text-gold">ShopEase Premiere</p>
            <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
              Timeless jewelry for every celebration.
            </h1>
            <p className="text-base text-gray-200">
              Discover artisan brands, custom commissions, and authenticated pieces. Shop with confidence,
              knowing each vendor is handpicked and approved.
            </p>
            <div className="flex flex-wrap gap-3">
              <button className="rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.4em] text-charcoal transition hover:bg-amber-400">
                Explore Collection
              </button>
              <button className="rounded-full border border-white/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.4em] text-white transition hover:border-gold">
                Discover Vendors
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs uppercase tracking-[0.3em] text-gray-300">
              {highlights.map((item) => (
                <span key={item} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2">
                  {item}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-[32px] border border-white/30 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <p className="text-xs uppercase tracking-[0.4em] text-gold">Brand Spotlight</p>
            <h3 className="mt-4 text-3xl font-semibold">Maison Aurélie</h3>
            <p className="text-sm text-gray-100">
              Hand-carved gold, certified diamonds, and bespoke service delivered worldwide.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-gray-100">
              <p>
                <span className="font-semibold text-gold">Collection </span>Rendezvous
              </p>
              <p>
                <span className="font-semibold text-gold">Delivery </span>Complimentary 3-day White Glove
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto space-y-8 px-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Featured</p>
            <h2 className="text-3xl font-semibold text-charcoal">New Arrivals</h2>
          </div>
          <button className="text-sm font-semibold text-gold">View new drops</button>
        </div>
        <motion.div layout className="grid gap-6 md:grid-cols-3">
          {isLoading
            ? Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-64 rounded-3xl bg-gray-100 shadow-lg" />
              ))
            : featured.map((product) => (
                <motion.div
                  key={product._id}
                  whileHover={{ translateY: -6 }}
                  className="luxury-card flex flex-col gap-3 p-5"
                >
                  <div
                    className="overflow-hidden rounded-2xl bg-gray-100"
                    style={{ aspectRatio: "4 / 3" }}
                  >
                    <img
                      src={product.images?.[0]}
                      alt={product.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs uppercase tracking-[0.3em] text-gold">Certified</p>
                    <h3 className="text-xl font-semibold text-charcoal">{product.title}</h3>
                    <p className="text-sm text-gray-500">₹{product.discountPrice ?? product.price}</p>
                  </div>
                </motion.div>
              ))}
        </motion.div>
      </section>

      <section className="max-w-6xl mx-auto space-y-6 px-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Trending categories</p>
            <h2 className="text-3xl font-semibold text-charcoal">Curated experiences</h2>
          </div>
          <button className="rounded-full border border-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]">
            Explore categories
          </button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {categories.map((category) => (
            <motion.div
              key={category._id}
              whileHover={{ translateY: -4 }}
              className="group rounded-3xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-gold"
            >
              <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Category</p>
              <h3 className="mt-2 text-xl font-semibold text-charcoal">{category.name}</h3>
              <p className="mt-2 text-sm text-gray-500">
                Inspired looks for every celebration.
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="bg-charcoal px-4 py-14 text-center text-white">
        <p className="text-xs uppercase tracking-[0.4em] text-gold">Join the circle</p>
        <h2 className="mt-3 text-3xl font-semibold">Subscribe for private drops</h2>
        <p className="mt-2 text-sm text-gray-300">Be the first to know about limited releases and private readings.</p>
        <div className="mx-auto mt-6 flex max-w-xl flex-wrap items-center justify-center gap-3">
          <input
            type="email"
            placeholder="Email address"
            className="w-full max-w-sm rounded-full border border-white/40 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-white/70 focus:border-gold focus:outline-none"
          />
          <button className="rounded-full bg-gold px-6 py-3 text-xs font-semibold uppercase tracking-[0.4em] text-charcoal">
            Join list
          </button>
        </div>
      </section>
    </main>
  );
}
