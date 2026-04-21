import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const ranges = [
  { label: "Daily", desc: "Today's figures" },
  { label: "Monthly", desc: "Current month" },
  { label: "Yearly", desc: "Year-to-date" },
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
      {loading ? "Preparing..." : "Download Excel"}
    </button>
  </motion.div>
);

export default function VendorReports() {
  const [loadingRange, setLoadingRange] = useState("");
  const [history, setHistory] = useState({});

  const download = async (range) => {
    try {
      setLoadingRange(range);
      const { data } = await api.get(`/vendor/reports/sales?range=${range}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `vendor-sales-${range}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Report ready");
      setHistory((prev) => ({ ...prev, [range]: new Date().toLocaleString() }));
    } catch {
      toast.error("Report failed");
    } finally {
      setLoadingRange("");
    }
  };

  const summary = useMemo(
    () => ranges.map((range) => ({ ...range, lastGenerated: history[range.label.toLowerCase()] })),
    [history]
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Vendor Reports</p>
            <h2 className="text-2xl font-semibold text-charcoal">Download Excel exports</h2>
          </div>
          <p className="text-xs text-gray-500">Secure & ready</p>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {summary.map((report) => (
            <ReportCard
              key={report.label}
              label={report.label}
              desc={report.desc}
              active={loadingRange === report.label.toLowerCase()}
              onClick={() => download(report.label.toLowerCase())}
              loading={loadingRange === report.label.toLowerCase()}
            />
          ))}
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {summary.map((report) => (
          <div key={`${report.label}-meta`} className="rounded-3xl border border-gray-200 bg-white/90 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{report.label}</p>
            <p className="text-sm text-gray-600">
              {report.lastGenerated ? `Last generated ${report.lastGenerated}` : "Never generated"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
