import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCartStore } from "../store/useCartStore.js";
import api from "../api/axios.js";
import toast from "react-hot-toast";

const schema = z.object({
  fullName: z.string().min(2),
  phone: z.string().min(7),
  address: z.string().min(5),
  city: z.string().min(2),
  country: z.string().min(2),
});

const formatCurrency = (value) => `₹${value.toLocaleString("en-IN")}`;

export default function Checkout() {
  const { items, clear } = useCartStore();
  const methods = useForm({ resolver: zodResolver(schema) });
  const [khaltiLoading, setKhaltiLoading] = useState(false);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const totals = useMemo(
    () => ({
      shippingCost: 250,
      itemsTotal: subtotal,
      grandTotal: subtotal + 250,
    }),
    [subtotal]
  );

  const onSubmit = async (values) => {
    try {
      await api.post("/orders", {
        orderItems: items.map((item) => ({
          productId: item.productId,
          qty: item.quantity,
        })),
        shippingAddress: {
          ...values,
          province: values.city,
        },
        paymentMethod: "COD",
        shippingCost: totals.shippingCost,
      });
      toast.success("Order placed! Vendor notified.");
      clear();
      methods.reset();
    } catch (err) {
      toast.error(err?.response?.data?.message ?? "Order failed");
    }
  };

  const handleKhalti = async () => {
    if (!items.length) return;
    setKhaltiLoading(true);
    const payload = {
      amount: Math.round(totals.grandTotal * 100),
      purchase_order_id: `order_${Date.now()}`,
      purchase_order_name: "ShopEase order",
      return_url: `${window.location.origin}/khalti/result`,
      website_url: window.location.origin,
    };
    try {
      const { data } = await api.post("/khalti/initiate", payload);
      if (data.payment_url) {
        window.location.href = data.payment_url;
      } else {
        throw new Error("Missing Khalti URL");
      }
    } catch (err) {
      toast.error("Unable to start Khalti payment");
      console.error(err);
    } finally {
      setKhaltiLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f9f5ef] px-4 py-10">
      <div className="mx-auto flex max-w-4xl flex-col gap-8 rounded-[28px] border border-gray-200 bg-white p-8 shadow-lg md:flex-row">
        <form className="flex-1 space-y-4" onSubmit={methods.handleSubmit(onSubmit)}>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Shipping</p>
            <h2 className="text-2xl font-semibold text-charcoal">Delivery address</h2>
          </div>
          {[
            { label: "Full Name", name: "fullName" },
            { label: "Phone", name: "phone" },
            { label: "Address", name: "address" },
            { label: "City", name: "city" },
            { label: "Country", name: "country" },
          ].map((field) => (
            <label key={field.name} className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
              {field.label}
              <input
                type="text"
                {...methods.register(field.name)}
                className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              />
              {methods.formState.errors[field.name] && (
                <p className="text-xs text-rose-500">{methods.formState.errors[field.name]?.message}</p>
              )}
            </label>
          ))}
          <button
            type="submit"
            className="w-full rounded-full bg-charcoal px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
          >
            Place order (COD)
          </button>
          <button
            type="button"
            onClick={handleKhalti}
            disabled={khaltiLoading}
            className="w-full rounded-full border border-gold px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-gold disabled:opacity-50"
          >
            {khaltiLoading ? "Redirecting..." : "Pay with Khalti"}
          </button>
        </form>
        <div className="flex-1 space-y-4 rounded-[24px] border border-gray-200 bg-[#f3eee6] p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Order summary</p>
          <div className="space-y-3 text-sm text-gray-600">
            {items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between">
                <span>
                  {item.title} x {item.quantity}
                </span>
                <strong className="text-charcoal">{formatCurrency(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <div className="space-y-2 border-t border-dashed border-gray-300 pt-3 text-sm">
            <div className="flex items-center justify-between">
              <span>Items total</span>
              <strong>{formatCurrency(totals.itemsTotal)}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Shipping</span>
              <strong>{formatCurrency(totals.shippingCost)}</strong>
            </div>
          </div>
          <div className="flex items-center justify-between text-lg font-semibold text-charcoal">
            <span>Grand total</span>
            <span>{formatCurrency(totals.grandTotal)}</span>
          </div>
          <p className="text-xs text-gray-500">
            COD available; digital payments will be enabled soon.
          </p>
        </div>
      </div>
    </main>
  );
}
