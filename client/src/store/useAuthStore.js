import { create } from "zustand";

const hydrate = () => {
  try {
    return {
      user: JSON.parse(localStorage.getItem("shopease_user")) ?? null,
      accessToken: localStorage.getItem("shopease_access"),
    };
  } catch (err) {
    return { user: null, accessToken: null };
  }
};

export const useAuthStore = create((set) => ({
  ...hydrate(),
  setUser: (user) => {
    localStorage.setItem("shopease_user", JSON.stringify(user));
    set({ user });
  },
  setAccessToken: (token) => {
    if (token) localStorage.setItem("shopease_access", token);
    else localStorage.removeItem("shopease_access");
    set({ accessToken: token });
  },
  logout: () => {
    localStorage.removeItem("shopease_user");
    localStorage.removeItem("shopease_access");
    set({ user: null, accessToken: null });
  },
}));
