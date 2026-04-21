import { useEffect } from "react";
import { Route, Routes, Outlet, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import HomePage from "../pages/HomePage.jsx";
import ShopPage from "../pages/ShopPage.jsx";
import ProductDetail from "../pages/ProductDetail.jsx";
import AboutPage from "../pages/AboutPage.jsx";
import Checkout from "../pages/Checkout.jsx";
import CartPage from "../pages/CartPage.jsx";
import LoginPage from "../pages/auth/LoginPage.jsx";
import RegisterPage from "../pages/auth/RegisterPage.jsx";
import AccountLayout from "../pages/account/AccountLayout.jsx";
import ProfilePage from "../pages/account/ProfilePage.jsx";
import OrdersPage from "../pages/account/OrdersPage.jsx";
import MessagesPage from "../pages/account/MessagesPage.jsx";
import LogoutPage from "../pages/account/LogoutPage.jsx";
import VendorLayout from "../pages/vendor/VendorLayout.jsx";
import VendorDashboard from "../pages/vendor/VendorDashboard.jsx";
import VendorProducts from "../pages/vendor/VendorProducts.jsx";
import VendorOrders from "../pages/vendor/VendorOrders.jsx";
import VendorMessages from "../pages/vendor/VendorMessages.jsx";
import VendorReports from "../pages/vendor/VendorReports.jsx";
import VendorAddProduct from "../pages/vendor/VendorAddProduct.jsx";
import AdminLayout from "../pages/admin/AdminLayout.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import AdminVendors from "../pages/admin/AdminVendors.jsx";
import AdminOrders from "../pages/admin/AdminOrders.jsx";
import AdminReports from "../pages/admin/AdminReports.jsx";
import AdminUsers from "../pages/admin/AdminUsers.jsx";
import AdminCategories from "../pages/admin/AdminCategories.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { useAuth } from "../hooks/useAuth.js";
import VendorProfilePage from "../pages/VendorProfilePage.jsx";
import CategoriesPage from "../pages/CategoriesPage.jsx";
import KhaltiResult from "../pages/KhaltiResult.jsx";

const PublicLayout = () => (
  <>
    <Navbar />
    <Outlet />
    <Footer />
  </>
);

const AuthInitializer = () => {
  const { refresh } = useAuth();
  useEffect(() => {
    refresh();
  }, [refresh]);
  return null;
};

export default function AppRoutes() {
  return (
    <>
      <AuthInitializer />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/:id" element={<ProductDetail />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Checkout />} />
          <Route path="/khalti/result" element={<KhaltiResult />} />
          <Route path="/auth/login" element={<LoginPage />} />
          <Route path="/auth/register" element={<RegisterPage />} />
        </Route>

        <Route
          path="/account/*"
          element={
            <ProtectedRoute role="user">
              <AccountLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/account/profile" replace />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="logout" element={<LogoutPage />} />
        </Route>

        <Route
          path="/vendor/*"
          element={
            <ProtectedRoute role="vendor">
              <VendorLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/vendor/dashboard" replace />} />
          <Route path="dashboard" element={<VendorDashboard />} />
          <Route path="products" element={<VendorProducts />} />
          <Route path="products/new" element={<VendorAddProduct />} />
          <Route path="orders" element={<VendorOrders />} />
          <Route path="messages" element={<VendorMessages />} />
          <Route path="reports" element={<VendorReports />} />
        </Route>

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="vendors" element={<AdminVendors />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="reports" element={<AdminReports />} />
        </Route>
        <Route path="/vendors/:id" element={<VendorProfilePage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
