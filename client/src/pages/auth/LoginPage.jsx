import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "../../hooks/useAuth.js";
import { Link, useNavigate } from "react-router-dom";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(schema),
  });

  const handleLogin = async (values) => {
    await login(values, (user) => {
      if (user.role === "admin") {
        navigate("/admin");
      } else if (user.role === "vendor") {
        navigate("/vendor");
      } else {
        navigate("/");
      }
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f7f4f0] px-4 py-12">
      <div className="w-full max-w-md space-y-6 rounded-[28px] border border-gray-200 bg-white p-8 shadow-lg">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-gray-500">Sign in</p>
          <h1 className="text-3xl font-semibold text-charcoal">Welcome back</h1>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(handleLogin)}>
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
          <button
            type="submit"
            className="w-full rounded-full bg-charcoal px-4 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-white"
          >
            Sign in
          </button>
        </form>
        <p className="text-center text-xs uppercase tracking-[0.3em] text-gray-500">
          New customer?{" "}
          <Link to="/auth/register" className="text-gold underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
