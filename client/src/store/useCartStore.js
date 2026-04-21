import { create } from "zustand";

const loadCart = () => {
  try {
    return JSON.parse(localStorage.getItem("shopease_cart")) ?? [];
  } catch {
    return [];
  }
};

export const useCartStore = create((set) => ({
  items: loadCart(),
  addItem: (item) =>
    set((state) => {
      const exists = state.items.find((i) => i.productId === item.productId);
      let updated;
      if (exists) {
        updated = state.items.map((i) =>
          i.productId === item.productId ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      } else {
        updated = [...state.items, item];
      }
      localStorage.setItem("shopease_cart", JSON.stringify(updated));
      return { items: updated };
    }),
  updateItem: (productId, quantity) =>
    set((state) => {
      const updated = state.items
        .map((item) => (item.productId === productId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0);
      localStorage.setItem("shopease_cart", JSON.stringify(updated));
      return { items: updated };
    }),
  clear: () => {
    localStorage.removeItem("shopease_cart");
    set({ items: [] });
  },
}));
