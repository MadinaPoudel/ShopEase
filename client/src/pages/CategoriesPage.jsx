import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import api from "../api/axios.js";

const fetchCategories = async () => {
  const { data } = await api.get("/categories");
  return data;
};

const categoryBanners = [
  { title: "Bridal Splendors", description: "Timeless statement sets" },
  { title: "Minimalist Lines", description: "Everyday silhouettes" },
  { title: "Gemstone Radiance", description: "Colored stones & contrast" },
];

export default function CategoriesPage() {
  const { data: categories = [], isLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategories,
  });

  return (
    <main className="space-y-12 bg-[#fdfaf6] px-4 py-10">
      <section className="rounded-3xl border border-gray-200 bg-white/90 p-10 shadow-lg">
        <div className="max-w-3xl space-y-4">
          <p className="text-xs uppercase tracking-[0.4em] text-gold">Categories</p>
          <h1 className="text-4xl font-semibold text-charcoal">Curated jewelry collections</h1>
          <p className="text-sm text-gray-500">
            Browse every approved category curated by ShopEase artisans and discover themed inspirations for every occasion.
          </p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {categoryBanners.map((banner) => (
            <motion.div
              key={banner.title}
              whileHover={{ translateY: -4 }}
              className="rounded-3xl border border-black/10 bg-white p-6 text-sm text-charcoal shadow-sm ring-1 ring-black/5"
            >
              <p className="text-xs uppercase tracking-[0.4em] text-black">{banner.title}</p>
              <p className="mt-3 text-sm text-black">{banner.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Browse</p>
            <h2 className="text-3xl font-semibold text-charcoal">Shop by category</h2>
          </div>
          <button className="rounded-full border border-gold px-5 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
            View all
          </button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {isLoading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-40 rounded-3xl bg-gray-100 shadow-lg" />
              ))
            : categories.map((category) => (
                <motion.div
                  key={category._id}
                  whileHover={{ translateY: -5 }}
                  className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm"
                >
                  <div className="h-40 w-full overflow-hidden bg-gradient-to-br from-gray-200 to-gray-100">
                    <img
                      src={
                        category.imageUrl ??
                        "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80"
                      }
                      alt={category.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-2 p-5">
                    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Category</p>
                    <h3 className="text-xl font-semibold text-charcoal">{category.name}</h3>
                    <p className="text-sm text-gray-500">
                      Discover the latest {category.name.toLowerCase()} styles and artisan stories.
                    </p>
                  </div>
                </motion.div>
              ))}
        </div>
      </section>
    </main>
  );
}
