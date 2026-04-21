import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const metals = ["gold", "silver", "platinum"];
const purities = ["18K", "22K", "24K"];
const stones = ["diamond", "ruby", "emerald", "none"];
const genders = ["men", "women", "unisex"];

export default function VendorAddProduct() {
  const navigate = useNavigate();
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const { register, handleSubmit, formState, watch } = useForm({
    defaultValues: { price: "", stock: "", makingCharges: "", size: "" },
  });
  const { data: categories = [] } = useQuery({
    queryKey: ["product-categories"],
    queryFn: async () => {
      const { data } = await api.get("/categories");
      return data;
    },
  });

  const selectedCategory = watch("categoryId");

  const [fallbackUrl, setFallbackUrl] = useState("");

  const onSubmit = async (values) => {
    if (!imageUrl && !fallbackUrl) return toast.error("Upload an image first");
    try {
      await api.post("/products", {
        ...values,
        images: [imageUrl || fallbackUrl],
        price: Number(values.price),        discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,        stock: Number(values.stock),
      });
      toast.success("Product added");
      navigate("/vendor/products");
    } catch (error) {
      toast.error(error?.response?.data?.message ?? "Could not add product");
    }
  };

  const handleFile = async (event) => {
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
      toast.success("Image uploaded");
    } catch {
      toast.error("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const dropdownStyles = "w-full rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm text-gray-600";

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-charcoal">Add Product</h2>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Title</label>
            <input
              {...register("title", { required: true })}
              placeholder="Eternal Necklace"
              className="mt-1 w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Category</label>
            <select
              {...register("categoryId")}
              className={dropdownStyles}
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Description</label>
          <textarea
            {...register("description", { required: true })}
            rows={3}
            className="mt-1 w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <select {...register("metalType")} className={dropdownStyles}>
            <option value="">Metal</option>
            {metals.map((metal) => (
              <option key={metal} value={metal}>
                {metal}
              </option>
            ))}
          </select>
          <select {...register("purity")} className={dropdownStyles}>
            <option value="">Purity</option>
            {purities.map((purity) => (
              <option key={purity} value={purity}>
                {purity}
              </option>
            ))}
          </select>
          <select {...register("stoneType")} className={dropdownStyles}>
            <option value="">Stone</option>
            {stones.map((stone) => (
              <option key={stone} value={stone}>
                {stone}
              </option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <select {...register("gender")} className={dropdownStyles}>
            <option value="">Gender</option>
            {genders.map((gender) => (
              <option key={gender} value={gender}>
                {gender}
              </option>
            ))}
          </select>
          <input
            {...register("size")}
            type="text"
            placeholder="Size / length"
            className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
          <input
            {...register("makingCharges")}
            type="number"
            placeholder="Making charges"
            className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <input
            {...register("price")}
            type="number"
            placeholder="Price (₹)"
            className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
          <input
            {...register("discountPrice")}
            type="number"
            placeholder="Discount price (optional)"
            className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
          <input
            {...register("stock")}
            type="number"
            placeholder="Stock"
            className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs uppercase tracking-[0.3em] text-gray-500">Image</label>
          <input type="file" accept="image/*" onChange={handleFile} className="text-sm text-gray-500" />
          {uploading ? (
            <p className="text-xs text-gray-400">Uploading…</p>
          ) : imageUrl ? (
            <div className="flex items-center gap-2 text-xs text-green-500">
              Image ready
            </div>
          ) : (
            <p className="text-xs text-gray-400">Upload a product image</p>
          )}
          <input
            value={fallbackUrl}
            onChange={(event) => setFallbackUrl(event.target.value)}
            placeholder="Or paste image URL"
            className="mt-1 w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-full bg-charcoal px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
          disabled={formState.isSubmitting}
        >
          Add product
        </button>
      </form>
    </div>
  );
}
