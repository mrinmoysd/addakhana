"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { AdminLoginSchema, type AdminLoginInput } from "@/lib/schemas";
import Logo from "@/components/Logo";

function Spinner() {
  return (
    <svg
      className="animate-spin h-4 w-4 text-white"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 12 0 12 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [navigating, setNavigating] = useState(false);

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
        setNavigating(true);
        router.push("/admin");
        router.refresh();
      } else if (res.status === 429) {
        setError("Too many attempts. Please wait 15 minutes.");
        setLoading(false);
      } else {
        setError("Invalid username or password.");
        setLoading(false);
      }
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const isBusy = loading || navigating;

  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-center px-4">
      {/* Full-page overlay while router navigates */}
      {navigating && (
        <div className="fixed inset-0 z-50 bg-cream/80 backdrop-blur-sm flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <Spinner />
            <p className="text-sm text-mid">Opening admin panel…</p>
          </div>
        </div>
      )}

      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <Logo size={48} />
        </div>

        <div className="bg-white rounded-2xl border border-border shadow-md px-6 py-8">
          <h1 className="text-xl font-medium text-charcoal mb-1">Admin Login</h1>
          <p className="text-sm text-mid mb-6">Addakhana owner portal</p>

          {error && (
            <div
              role="alert"
              className="mb-4 px-4 py-3 rounded-xl bg-saffron-light border border-saffron/30 text-sm text-charcoal flex items-start gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="mt-0.5 shrink-0 text-saffron" aria-hidden="true">
                <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M8 5v3.5M8 11h.01" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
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
                disabled={isBusy}
                className={`w-full px-4 py-3 rounded-xl border text-sm text-charcoal bg-white focus:outline-none focus:ring-2 transition disabled:opacity-60
                  ${errors.username ? "border-saffron ring-saffron/20" : "border-border focus:border-saffron focus:ring-saffron/20"}`}
                {...register("username")}
              />
              {errors.username && (
                <p className="mt-1 text-xs text-saffron">{errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wide text-mid mb-1.5">
                Password
              </label>
              <input
                type="password"
                autoComplete="current-password"
                disabled={isBusy}
                className={`w-full px-4 py-3 rounded-xl border text-sm text-charcoal bg-white focus:outline-none focus:ring-2 transition disabled:opacity-60
                  ${errors.password ? "border-saffron ring-saffron/20" : "border-border focus:border-saffron focus:ring-saffron/20"}`}
                {...register("password")}
              />
              {errors.password && (
                <p className="mt-1 text-xs text-saffron">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isBusy}
              className="w-full py-3 rounded-xl bg-saffron text-white font-medium text-sm hover:bg-saffron-dark transition disabled:opacity-70 mt-2 flex items-center justify-center gap-2"
            >
              {isBusy && <Spinner />}
              {loading ? "Signing in…" : navigating ? "Opening admin…" : "Sign in"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
