import { Outlet, NavLink, useNavigate } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";

const navItems = [
  { label: "Dashboard", to: "/vendor/dashboard" },
  { label: "Products", to: "/vendor/products" },
  { label: "Orders", to: "/vendor/orders" },
  { label: "Messages", to: "/vendor/messages" },
  { label: "Reports", to: "/vendor/reports" },
];

export default function VendorLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <DashboardLayout title="Vendor Center" navItems={navItems}>
      <div className="flex justify-end space-x-2">
        <button
          onClick={handleLogout}
          className="rounded-full border border-gold px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-gold shadow-sm"
        >
          Logout
        </button>
      </div>
      <Outlet />
    </DashboardLayout>
  );
}
