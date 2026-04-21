import { Link } from "react-router-dom";
import { useCartStore } from "../store/useCartStore.js";
import { motion } from "framer-motion";

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

export default function CartPage() {
  const items = useCartStore((state) => state.items);
  const updateItem = useCartStore((state) => state.updateItem);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!items.length) {
    return (
      <div className="min-h-screen px-4 py-20">
        <p className="text-center text-xl font-semibold text-charcoal">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f9f5ef] px-4 py-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gray-400">Cart Summary</p>
              <h1 className="text-3xl font-semibold text-charcoal">Secure checkout</h1>
            </div>
            <span className="rounded-full border border-gold/60 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-gold">
              {items.length} Items
            </span>
          </div>
          <p className="mt-4 text-sm text-gray-500">
            All vendors are verified and shipments are tracked end-to-end. You can also message the seller directly anytime.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid gap-6 lg:grid-cols-[0.9fr,0.5fr]"
        >
          <div className="space-y-4 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            {items.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between rounded-2xl border border-gray-100 p-4 transition hover:border-gold"
              >
                <div className="flex items-center gap-4">
                  <img src={item.image} alt={item.title} className="h-16 w-16 rounded-2xl object-cover" />
                  <div>
                    <p className="text-sm font-semibold text-charcoal">{item.title}</p>
                    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{formatCurrency(item.price)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateItem(item.productId, item.quantity - 1)}
                    className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
                  >
                    -
                  </button>
                  <span className="text-xs font-semibold text-charcoal">{item.quantity}</span>
                  <button
                    onClick={() => updateItem(item.productId, item.quantity + 1)}
                    className="rounded-full border border-gray-300 px-3 py-1 text-xs font-semibold"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-6 rounded-3xl border border-gray-200 bg-white p-6 shadow-lg">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Order total</p>
              <p className="text-4xl font-semibold text-charcoal">{formatCurrency(subtotal)}</p>
              <p className="text-sm text-gray-500">Gateway taxes and duties included</p>
            </div>
            <div className="space-y-3 rounded-2xl border border-dashed border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
              <p>Your order ships from Mumbai and Jaipur partner ateliers.</p>
              <p>
                Need assistance? <Link to="/account/messages" className="text-gold underline">Message a concierge</Link>
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                to="/checkout"
                className="rounded-full bg-charcoal px-6 py-3 text-center text-sm font-semibold uppercase tracking-[0.3em] text-white"
              >
                Proceed to Checkout
              </Link>
              <button
                className="rounded-full border border-gold px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-charcoal"
                disabled
              >
                Digital wallets (coming soon)
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
