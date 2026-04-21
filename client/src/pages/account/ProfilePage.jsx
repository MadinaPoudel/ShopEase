import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "../../store/useAuthStore.js";
import api from "../../api/axios.js";
import toast from "react-hot-toast";

const schema = z.object({
  name: z.string().min(2),
  phone: z.string().min(7).optional(),
});

const StatCard = ({ label, value }) => (
  <div className="rounded-3xl border border-gray-100 bg-white/90 p-5 shadow-sm">
    <p className="text-xs uppercase tracking-[0.3em] text-gray-400">{label}</p>
    <p className="text-2xl font-semibold text-charcoal">{value}</p>
  </div>
);

export default function ProfilePage() {
  const user = useAuthStore((state) => state.user);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { name: user?.name ?? "", phone: user?.phone ?? "" },
  });

  const addressCount = user?.addresses?.length ?? 0;
  const defaultAddress = useMemo(
    () => user?.addresses?.find((address) => address.isDefault) ?? user?.addresses?.[0],
    [user?.addresses]
  );

  const onSubmit = async (values) => {
    try {
      await api.put("/users/me", values);
      toast.success("Profile updated");
    } catch (err) {
      toast.error("Update failed");
    }
  };

  return (
    <section className="space-y-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="space-y-4 rounded-3xl border border-gray-200 bg-white/90 p-6 shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Personal Details</p>
            <h2 className="text-2xl font-semibold text-charcoal">Keep it polished</h2>
          </div>
          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
                Name
                <input
                  type="text"
                  {...register("name")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
                />
                {formState.errors.name && <p className="text-xs text-red-500">{formState.errors.name.message}</p>}
              </label>
              <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
                Phone
                <input
                  type="text"
                  {...register("phone")}
                  className="w-full rounded-2xl border border-gray-200 px-4 py-2 text-sm"
                />
              </label>
            </div>
            <button className="w-full rounded-full bg-charcoal px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white">
              Save changes
            </button>
          </form>
        </div>
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <StatCard label="Addresses" value={addressCount} />
            <StatCard label="Joined" value={new Date(user?.createdAt ?? Date.now()).toLocaleDateString()} />
          </div>
          <div className="rounded-3xl border border-gray-200 bg-white/90 p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Default Address</p>
            {defaultAddress ? (
              <div className="mt-2 space-y-1 text-sm text-gray-600">
                <p className="font-semibold text-charcoal">{defaultAddress.fullName}</p>
                <p>{defaultAddress.phone}</p>
                <p>{defaultAddress.street}</p>
                <p>
                  {defaultAddress.city}, {defaultAddress.province}
                </p>
                <p>{defaultAddress.country}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">No address added yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
