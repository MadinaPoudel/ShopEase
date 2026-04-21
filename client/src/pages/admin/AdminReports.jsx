import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const ranges = [
  { label: "Daily", value: "daily", desc: "Snapshot of today's sales" },
  { label: "Monthly", value: "monthly", desc: "Trend for the current month" },
  { label: "Yearly", value: "yearly", desc: "Annual summary" },
];

const ReportCard = ({ label, desc, active, onClick, loading }) => (
  <motion.div
    whileHover={{ translateY: -3 }}
    className={`flex flex-col justify-between gap-4 rounded-3xl border px-6 py-6 shadow-sm transition ${
      active ? "border-gold bg-gold/10" : "border-gray-200 bg-white"
    }`}
  >
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
      <h3 className="text-lg font-semibold text-charcoal">{desc}</h3>
    </div>
    <button
      onClick={onClick}
      disabled={loading}
      className="rounded-full border border-charcoal px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em]"
    >
      {loading ? "Generating…" : "Download Report"}
    </button>
  </motion.div>
);

export default function AdminReports() {
  const [loadingRange, setLoadingRange] = useState("");
  const [lastGenerated, setLastGenerated] = useState({});

  const download = async (range) => {
    try {
      setLoadingRange(range);
      const { data } = await api.get(`/admin/reports?range=${range}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `admin-sales-${range}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Report ready");
      setLastGenerated((prev) => ({ ...prev, [range]: new Date().toLocaleString() }));
    } catch {
      toast.error("Report failed");
    } finally {
      setLoadingRange("");
    }
  };

  const summary = useMemo(
    () => ranges.map((range) => ({ ...range, generatedAt: lastGenerated[range.value] })),
    [lastGenerated]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-col gap-2">
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Excel Reports</p>
          <h2 className="text-2xl font-semibold text-charcoal">Export performance data</h2>
          <p className="text-sm text-gray-500">
            Every export ships with sales by vendor, date range, and totals ready for finance.
          </p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {summary.map((report) => (
            <ReportCard
              key={report.value}
              label={report.label}
              desc={report.desc}
              active={loadingRange === report.value}
              onClick={() => download(report.value)}
              loading={loadingRange === report.value}
            />
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {summary.map((report) => (
          <div key={`${report.value}-meta`} className="rounded-3xl border border-gray-200 bg-white/90 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{report.label}</p>
            <p className="text-sm text-gray-700">{report.generatedAt ? `Generated on ${report.generatedAt}` : "Not yet generated"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
