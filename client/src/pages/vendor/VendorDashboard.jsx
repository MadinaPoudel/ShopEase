import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import api from "../../api/axios.js";

const fetchVendorDashboard = async () => {
  const { data } = await api.get("/vendor/dashboard");
  return data;
};

const StatCard = ({ label, value, icon }) => (
  <div className="flex items-start gap-3 rounded-3xl border border-gray-100 bg-white/90 p-5 shadow-sm">
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/10 text-gold text-xl">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{label}</p>
      <p className="text-2xl font-semibold text-charcoal">{value}</p>
    </div>
  </div>
);

const TopMetric = ({ label, value }) => (
  <div className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-charcoal shadow-sm">
    <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
    <p className="text-lg">{value}</p>
  </div>
);

export default function VendorDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["vendor-dashboard"],
    queryFn: fetchVendorDashboard,
  });

  const stats = useMemo(
    () => [
      { label: "Total Products", value: data?.totalProducts ?? 0, icon: "💍" },
      { label: "Total Orders", value: data?.totalOrders ?? 0, icon: "🧾" },
      { label: "Today Sales", value: `₹${data?.todaySales ?? 0}`, icon: "⚡" },
      { label: "Lifetime Sales", value: `₹${data?.yearSales ?? 0}`, icon: "🏆" },
    ],
    [data]
  );

  const chartData = data?.dailySales ?? [];
  const topProducts = data?.topProducts ?? [];

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr,0.8fr]">
        <div className="rounded-3xl border border-gray-100 bg-white/90 p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-charcoal">Daily Sales</h2>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Last 7 days</p>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.length ? chartData : [{ date: "Mon", sales: 0 }]}>
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${value}`} />
                <Line type="monotone" dataKey="sales" stroke="#b99058" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="space-y-4 rounded-3xl border border-gray-100 bg-white/90 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-charcoal">Top Sellers</h3>
          <div className="grid gap-3">
            {topProducts.length ? (
              topProducts.map((product) => (
                <TopMetric key={product.label} label={product.label} value={`₹${product.total}`} />
              ))
            ) : (
              <p className="text-sm text-gray-500">No product sales yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
