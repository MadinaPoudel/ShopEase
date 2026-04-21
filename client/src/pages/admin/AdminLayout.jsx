import { Outlet } from "react-router-dom";
import DashboardLayout from "../../layouts/DashboardLayout.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import { useNavigate } from "react-router-dom";

const navItems = [
  { label: "Dashboard", to: "/admin/dashboard" },
  { label: "Vendor Approvals", to: "/admin/vendors" },
  { label: "Users", to: "/admin/users" },
  { label: "Categories", to: "/admin/categories" },
  { label: "Orders", to: "/admin/orders" },
  { label: "Reports", to: "/admin/reports" },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <DashboardLayout title="Admin Control" navItems={navItems}>
      <div className="flex justify-end">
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
