import { NavLink, Outlet } from "react-router-dom";
import Navbar from "../../components/Navbar.jsx";

const tabs = [
  { label: "Profile", to: "/account/profile" },
  { label: "Orders", to: "/account/orders" },
  { label: "Messages", to: "/account/messages" },
  { label: "Logout", to: "/account/logout" },
];

export default function AccountLayout() {
  return (
    <>
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl">
          <div className="mb-6 flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <NavLink
                key={tab.label}
                to={tab.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] ${isActive ? "bg-charcoal text-white" : "bg-gray-100 text-gray-500"}`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </div>
      </main>
    </>
  );
}
