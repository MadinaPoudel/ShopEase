import { useCallback } from "react";
import toast from "react-hot-toast";
import api from "../api/axios.js";
import { useAuthStore } from "../store/useAuthStore.js";

const getErrorMessage = (error, fallbackMessage) => {
  const response = error?.response?.data;
  if (response?.message) return response.message;
  if (response?.errors && typeof response.errors === "object") {
    const firstError = Object.values(response.errors)
      .map((entry) => entry?._errors?.[0])
      .find(Boolean);
    if (firstError) return firstError;
  }
  return error?.message ?? fallbackMessage;
};

export const useAuth = () => {
  const setUser = useAuthStore((state) => state.setUser);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const logout = useAuthStore((state) => state.logout);

  const login = useCallback(
    async (values, onSuccess) => {
      try {
        const { data } = await api.post("/auth/login", values);
        setUser(data.user);
        setAccessToken(data.accessToken);
        toast.success("Welcome back to ShopEase");
        if (onSuccess) onSuccess(data.user);
      } catch (error) {
        toast.error(getErrorMessage(error, "Login failed"));
        return null;
      }
    },
    [setAccessToken, setUser]
  );

  const register = useCallback(
    async (values, isVendor) => {
      const endpoint = isVendor ? "/auth/register-vendor" : "/auth/register-user";
      try {
        await api.post(endpoint, values);
        toast.success("Check your inbox for confirmation");
      } catch (error) {
        toast.error(getErrorMessage(error, "Registration failed"));
      }
    },
    []
  );

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.post("/auth/refresh");
      setAccessToken(data.accessToken);
      return data.accessToken;
    } catch (err) {
      logout();
      return null;
    }
  }, [logout, setAccessToken]);

  const logoutFlow = useCallback(async () => {
    await api.post("/auth/logout");
    logout();
  }, [logout]);

  return { login, register, refresh, logout: logoutFlow };
};
