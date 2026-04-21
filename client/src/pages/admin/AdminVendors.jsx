import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const statusStyles = {
  approved: "bg-emerald-100 text-emerald-800",
  pending: "bg-amber-100 text-amber-800",
  rejected: "bg-red-100 text-red-700",
};

const badge = (status) => statusStyles[status?.toLowerCase()] ?? "bg-gray-100 text-gray-700";

const StatCard = ({ label, value, icon }) => (
  <motion.div
    whileHover={{ translateY: -4 }}
    className="flex items-center gap-3 rounded-3xl border border-gray-100 bg-white/80 p-5 shadow-sm transition"
  >
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/20 text-gold text-xl">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-[0.3em] text-gray-500">{label}</p>
      <p className="text-2xl font-semibold text-charcoal">{value}</p>
    </div>
  </motion.div>
);

export default function AdminVendors() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["admin-vendors"],
    queryFn: async () => {
      const { data } = await api.get("/admin/vendors");
      return data;
    },
  });

  const pending = vendors.filter((vendor) => vendor.status === "pending").length;
  const approved = vendors.filter((vendor) => vendor.status === "approved").length;
  const rejected = vendors.filter((vendor) => vendor.status === "rejected").length;

  const filteredVendors = useMemo(() => {
    return vendors.filter((vendor) => {
      const matchesStatus = filter === "all" ? true : vendor.status === filter;
      const matchesSearch = vendor.shopName.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [vendors, filter, searchTerm]);

  const handleStatus = async (vendorId, status) => {
    try {
      await api.patch(`/admin/vendors/${vendorId}/status`, { status });
      toast.success("Vendor status updated");
      queryClient.invalidateQueries(["admin-vendors"]);
    } catch {
      toast.error("Unable to update vendor");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Pending" value={pending} icon="⌛" />
        <StatCard label="Approved" value={approved} icon="✅" />
        <StatCard label="Rejected" value={rejected} icon="⛔" />
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search by shop name"
            className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-2xl border border-gray-200 bg-white px-4 py-2 text-sm"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">Shop</th>
                <th className="px-3 py-2">Owner</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(isLoading ? Array.from({ length: 4 }) : filteredVendors).map((vendor, index) => (
                <tr key={vendor?._id ?? index} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-semibold text-charcoal">{vendor?.shopName ?? <span className="text-gray-400">Loading</span>}</td>
                  <td className="px-3 py-3 text-gray-600">{vendor?.userId?.name ?? "—"}</td>
                  <td className="px-3 py-3 text-xs text-gray-500">{vendor?.userId?.email ?? "--"}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badge(vendor?.status)}`}>
                      {vendor?.status ?? "Unknown"}
                    </span>
                  </td>
                  <td className="px-3 py-3 space-x-2">
                    <motion.button
                      onClick={() => handleStatus(vendor._id, "approved")}
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-green-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-green-600"
                    >
                      Approve
                    </motion.button>
                    <motion.button
                      onClick={() => handleStatus(vendor._id, "rejected")}
                      whileHover={{ scale: 1.03 }}
                      className="rounded-full border border-red-500 px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-red-600"
                    >
                      Reject
                    </motion.button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
