import { NavLink, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore.js";

const links = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "About", to: "/about" },
];

export default function Navbar() {
  const user = useAuthStore((state) => state.user);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="text-xl font-semibold text-charcoal">ShopEase</div>
          <span className="text-gold">Jewelry & Ornaments</span>
        </div>
        <nav className="hidden md:flex items-center gap-4">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              className={({ isActive }) =>
                `text-sm font-medium transition ${isActive ? "text-charcoal" : "text-gray-500"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/cart")}
            className="rounded-full border border-gold px-3 py-1 text-sm font-semibold text-charcoal hover:bg-gold hover:text-white transition"
          >
            Cart
          </button>
          {user ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  navigate(user.role === "vendor" ? "/vendor" : user.role === "admin" ? "/admin" : "/account")
                }
                className="text-sm font-medium text-charcoal hover:text-gold transition"
              >
                {user.name}
              </button>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xs uppercase">
                {user.name?.[0]}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={() => navigate("/auth/login")} className="text-sm text-gray-600 hover:text-charcoal">
                Sign in
              </button>
              <button
                onClick={() => navigate("/auth/register")}
                className="rounded-2xl bg-charcoal px-3 py-1 text-sm font-semibold text-white shadow-lg"
              >
                Join
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
