import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const badge = (blocked) =>
  blocked ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-800";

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

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");

  const { data: users = [], isLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data } = await api.get("/admin/users");
      return data;
    },
  });

  const blockedCount = users.filter((user) => user.isBlocked).length;
  const activeCount = users.length - blockedCount;

  const filteredUsers = useMemo(() => {
    if (!searchTerm) return users;
    return users.filter((user) =>
      user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);

  const toggleBlock = async (userId, block = true) => {
    try {
      await api.patch(`/admin/users/${userId}/${block ? "block" : "unblock"}`);
      toast.success(block ? "User blocked" : "User unblocked");
      queryClient.invalidateQueries(["admin-users"]);
    } catch {
      toast.error("Action failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <StatCard label="Active Users" value={activeCount} icon="🧑" />
        <StatCard label="Blocked Users" value={blockedCount} icon="🚫" />
      </div>

      <div className="rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search users by name or email"
            className="w-full max-w-sm rounded-2xl border border-gray-200 px-4 py-2 text-sm"
          />
        </div>
        <div className="mt-6 overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-sm">
            <thead className="bg-gray-50 uppercase tracking-[0.3em] text-xs text-gray-500">
              <tr>
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Role</th>
                <th className="px-3 py-2">Status</th>
                <th className="px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {(isLoading ? Array.from({ length: 4 }) : filteredUsers).map((user, index) => (
                <tr key={user?._id ?? index} className="hover:bg-gray-50">
                  <td className="px-3 py-3 font-semibold text-charcoal">{user?.name ?? <span className="text-gray-400">Loading</span>}</td>
                  <td className="px-3 py-3 text-gray-600">{user?.email ?? "--"}</td>
                  <td className="px-3 py-3 text-xs uppercase tracking-[0.3em] text-gray-500">{user?.role ?? "user"}</td>
                  <td className="px-3 py-3">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${badge(user?.isBlocked)}`}>
                      {user?.isBlocked ? "Blocked" : "Active"}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    {user ? (
                      <motion.button
                        onClick={() => toggleBlock(user._id, !user.isBlocked)}
                        whileHover={{ scale: 1.03 }}
                        className="rounded-full border border-charcoal px-3 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-charcoal"
                      >
                        {user.isBlocked ? "Unblock" : "Block"}
                      </motion.button>
                    ) : null}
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
