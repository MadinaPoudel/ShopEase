import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../../hooks/useAuth.js";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  shopName: z.string().optional(),
});

export default function RegisterPage() {
  const [isVendor, setIsVendor] = useState(false);
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
  });
  const { register: registerUser } = useAuth();

  const onSubmit = (values) => {
    registerUser(isVendor ? { ...values, shopName: values.shopName } : values, isVendor);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f4f0] px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-[28px] border border-gray-200 bg-white p-8 shadow-lg">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Create account</p>
          <h1 className="text-3xl font-semibold text-charcoal">Join ShopEase</h1>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
            Name
            <input
              type="text"
              {...register("name")}
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              placeholder="Anika Shah"
            />
            {formState.errors.name && (
              <p className="text-xs text-rose-500">{formState.errors.name.message}</p>
            )}
          </label>
          <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
            Email
            <input
              type="email"
              {...register("email")}
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              placeholder="you@example.com"
            />
            {formState.errors.email && (
              <p className="text-xs text-rose-500">{formState.errors.email.message}</p>
            )}
          </label>
          <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
            Password
            <input
              type="password"
              {...register("password")}
              className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:border-gold focus:outline-none"
              placeholder="••••••••"
            />
            {formState.errors.password && (
              <p className="text-xs text-rose-500">{formState.errors.password.message}</p>
            )}
          </label>
          <label className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.3em] text-gray-500">
            <input
              type="checkbox"
              checked={isVendor}
              onChange={(event) => setIsVendor(event.target.checked)}
              className="h-4 w-4 rounded border border-gray-300"
            />
            Register as a vendor
          </label>
          {isVendor && (
            <label className="space-y-1 text-xs uppercase tracking-[0.3em] text-gray-500">
              Shop name
              <input
                type="text"
                {...register("shopName")}
                className="w-full rounded-2xl border border-gray-300 px-4 py-3 text-sm focus:border-gold focus:outline-none"
                placeholder="Aurora Studio"
              />
            </label>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-charcoal px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
          >
            Create account
          </button>
        </form>
        <p className="text-center text-xs uppercase tracking-[0.3em] text-gray-500">
          Already have an account?{" "}
          <Link to="/auth/login" className="text-gold underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
