import { useCartStore } from "../store/useCartStore.js";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const DEFAULT_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80";
const baseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:5000";

const normalizeImage = (value) => {
  if (!value) return DEFAULT_PRODUCT_IMAGE;
  if (value.startsWith("http")) return value;
  if (value.startsWith("/")) return `${baseUrl}${value}`;
  if (value.startsWith("uploads/") || value.startsWith("uploads\\")) return `${baseUrl}/${value}`;
  return value;
};

const getDisplayImage = (product) => {
  const raw = product.images?.[0];
  return normalizeImage(raw);
};

export default function ProductCard({ product }) {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <Link to={`/products/${product._id}`} className="block">
      <motion.div className="luxury-card flex flex-col" whileHover={{ scale: 1.01 }}>
        <div className="relative h-56 w-full overflow-hidden rounded-2xl">
          <img src={getDisplayImage(product)} alt={product.title} className="h-full w-full object-cover" />
          {product.authenticityBadge && (
            <span className="absolute top-3 left-3 rounded-full bg-gold px-3 py-1 text-xs uppercase">
              Certified
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col justify-between p-4">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{product.metalType}</p>
            <h3 className="text-lg font-semibold text-charcoal">{product.title}</h3>
            <p className="text-sm text-gray-500 line-clamp-2">{product.description}</p>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 line-through">{product.discountPrice && `₹${product.price}`}</p>
              <p className="text-lg font-bold text-charcoal">₹{product.discountPrice ?? product.price}</p>
            </div>
            <button
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                addItem({
                  productId: product._id,
                  quantity: 1,
                  title: product.title,
                  price: product.discountPrice ?? product.price,
                  image: getDisplayImage(product),
                });
              }}
              className="rounded-full border border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-charcoal transition hover:bg-gold hover:text-white"
            >
              Add
            </button>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
