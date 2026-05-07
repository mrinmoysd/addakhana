"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AdminLoginSchema, type AdminLoginInput } from "@/lib/schemas";
import Logo from "@/components/Logo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AdminLoginInput>({
    resolver: zodResolver(AdminLoginSchema),
  });

  async function onSubmit(data: AdminLoginInput) {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        router.push("/admin");
        router.refresh();
      } else if (res.status === 429) {
        setError("Too many attempts. Please wait 15 minutes.");
      } else {
        setError("Invalid username or password.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Logo size={48} />
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-md px-6 py-8">
          <h1 className="text-xl font-medium text-charcoal mb-1">Admin Login</h1>
          <p className="text-sm text-mid mb-6">Addakhana owner portal</p>

          {error && (
            <div role="alert" className="mb-4 px-4 py-3 rounded-xl bg-saffron-light border border-saffron/30 text-sm text-charcoal">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-mid mb-1.5">
                Username
              </label>
              <input
                type="text"
                autoComplete="username"
                className={`w-full px-4 py-3 rounded-xl border text-sm text-charcoal bg-white focus:outline-none focus:ring-2 transition
                  ${errors.username ? "border-saffron ring-saffron/20" : "border-border focus:border-saffron focus:ring-saffron/20"}`}
                {...register("username")}
              />
              {errors.username && <p className="mt-1 text-xs text-saffron">{errors.username.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-mid mb-1.5">
                Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                className={`w-full px-4 py-3 rounded-xl border text-sm text-charcoal bg-white focus:outline-none focus:ring-2 transition
                  ${errors.password ? "border-saffron ring-saffron/20" : "border-border focus:border-saffron focus:ring-saffron/20"}`}
                {...register("password")}
              />
              {errors.password && <p className="mt-1 text-xs text-saffron">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-saffron text-white font-medium text-sm hover:bg-saffron-dark transition disabled:opacity-60 mt-2"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
