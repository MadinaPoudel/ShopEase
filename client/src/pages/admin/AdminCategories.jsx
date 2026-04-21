import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const StatCard = ({ label, value, icon }) => (
  <motion.div
    whileHover={{ translateY: -3 }}
    className="flex items-center gap-3 rounded-3xl border border-gray-100 bg-white/80 p-5 shadow-sm transition"
  >
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/20 text-gold text-xl">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-charcoal">{value}</p>
    </div>
  </motion.div>
);

const badgeStyle = (image) => (image ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-700");

export default function AdminCategories() {
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");

  const { data: categories = [], isLoading, refetch } = useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await api.get("/categories");
      return data;
    },
  });

  const visibleCount = categories.length;
  const withImage = categories.filter((category) => category.imageUrl).length;

  const filteredCategories = useMemo(() => {
    if (!search) return categories;
    return categories.filter((category) => category.name.toLowerCase().includes(search.toLowerCase()));
  }, [categories, search]);

  const createCategory = async (name) => {
    if (!name.trim()) return toast.error("Category name is required");
    setSaving(true);
    try {
      await api.post("/admin/categories", { name: name.trim(), imageUrl });
      toast.success("Category created");
      setImageUrl("");
      setName("");
      refetch();
    } catch (err) {
      toast.error(err.response?.data?.message ?? "Could not create category");
    } finally {
      setSaving(false);
    }
  };

  const deleteCategory = async (id) => {
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success("Category removed");
      refetch();
    } catch {
      toast.error("Remove failed");
    }
  };

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("image", file);
    setUploading(true);
    try {
      const { data } = await api.post("/uploads/image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setImageUrl(data.url);
      toast.success("Image ready");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard label="Listed Categories" value={visibleCount} icon="🗂️" />
        <StatCard label="With Images" value={withImage} icon="🖼️" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr,1.2fr]">
        <motion.div
          whileHover={{ translateY: -2 }}
          className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-xl font-semibold text-charcoal">Add Category</h2>
          <p className="text-sm text-gray-500">Upload an optional hero image to keep the page luxurious.</p>
          <div className="mt-6 grid gap-3">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Category name"
              className="rounded-2xl border border-gray-200 px-4 py-2 text-sm"
            />
            <input
              type="file"
              accept="image/*"
              onChange={uploadImage}
              className="rounded-2xl border border-gray-200 px-4 py-2 text-sm"
            />
            <button
              onClick={() => createCategory(name)}
              disabled={saving || !name.trim()}
              className="rounded-2xl border border-gold px-4 py-2 text-sm font-semibold uppercase tracking-[0.3em] text-gold disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Category"}
            </button>
            <p className="text-xs text-gray-500">{uploading ? "Uploading image…" : imageUrl ? "Image ready for preview" : "Image optional"}</p>
          </div>
        </motion.div>
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-charcoal">Category Library</h2>
              <p className="text-sm text-gray-500">Live from MongoDB</p>
            </div>
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search categories"
              className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
            />
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
              <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
                <tr>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Slug</th>
                  <th className="px-3 py-2">Image</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {(isLoading ? Array.from({ length: 4 }) : filteredCategories).map((category, index) => (
                  <tr key={category?._id ?? index} className="hover:bg-gray-50">
                    <td className="px-3 py-3 font-semibold text-charcoal">{category?.name ?? <span className="text-gray-400">Loading</span>}</td>
                    <td className="px-3 py-3 text-xs uppercase tracking-[0.3em] text-gray-500">{category?.slug ?? "—"}</td>
                    <td className="px-3 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badgeStyle(category?.imageUrl)}`}>
                        {category?.imageUrl ? "Image" : "Placeholder"}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <motion.button
                        onClick={() => deleteCategory(category._id)}
                        whileHover={{ scale: 1.05 }}
                        className="rounded-full border border-red-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-red-600"
                      >
                        Remove
                      </motion.button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
