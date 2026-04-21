import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

export default function DashboardLayout({ title, navItems = [], children, accent = "gold" }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleHome = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="grid min-h-screen grid-cols-1 gap-6 md:grid-cols-[250px,1fr]">
        <aside className="border-r border-gray-200 bg-charcoal text-white p-6">
          <div className="text-xl font-semibold text-gold">ShopEase</div>
          <button
            onClick={handleHome}
            className="mt-2 inline-flex items-center gap-1 rounded-full border border-white/40 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em]"
          >
            Back to Home
          </button>
          <nav className="mt-8 flex flex-col gap-3">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 font-semibold transition ${isActive ? "bg-gold text-charcoal" : "text-white/80"}`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main className="p-6">
          <header className="mb-6 flex items-center justify-between">
            <h1 className="text-2xl font-semibold text-charcoal">{title}</h1>
            <div className="text-sm text-gray-500">Luxury view</div>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}
