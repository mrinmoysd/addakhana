"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { RegisterSchema, type RegisterInput } from "@/lib/schemas";
import Logo from "@/components/Logo";

type ApiError = "DUPLICATE_MOBILE" | "CAMPAIGN_CLOSED" | "RATE_LIMITED" | "INTERNAL_ERROR" | null;

export default function PromoPage() {
  const router = useRouter();
  const [apiError, setApiError] = useState<ApiError>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    mode: "onBlur",
  });

  async function onSubmit(data: RegisterInput) {
    setIsSubmitting(true);
    setApiError(null);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (res.status === 201 && json.success) {
        router.push(
          `/promo/success?code=${encodeURIComponent(json.promo_code)}&pct=${json.discount_pct}`
        );
        return;
      }

      if (res.status === 410) {
        router.push("/promo/closed");
        return;
      }

      setApiError(json.error ?? "INTERNAL_ERROR");
    } catch {
      setApiError("INTERNAL_ERROR");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-start px-4 py-10">
      {/* Header */}
      <div className="w-full max-w-md mb-8">
        <a href="/" aria-label="Back to Addakhana home">
          <Logo size={40} />
        </a>
      </div>

      {/* Card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-border px-6 py-8">
        <h1 className="text-2xl font-medium text-charcoal mb-1">
          Claim your discount
        </h1>
        <p className="text-mid text-sm mb-6">
          Fill in your details to get your exclusive Addakhana promo code.
        </p>

        {/* Duplicate mobile error — inline, no redirect */}
        {apiError === "DUPLICATE_MOBILE" && (
          <div
            role="alert"
            className="mb-5 px-4 py-3 rounded-xl bg-saffron-light border border-saffron/30 text-charcoal text-sm"
          >
            This offer is no longer valid for your number.
          </div>
        )}

        {apiError === "RATE_LIMITED" && (
          <div role="alert" className="mb-5 px-4 py-3 rounded-xl bg-saffron-light border border-saffron/30 text-charcoal text-sm">
            Too many attempts. Please wait a minute and try again.
          </div>
        )}

        {apiError === "INTERNAL_ERROR" && (
          <div role="alert" className="mb-5 px-4 py-3 rounded-xl bg-saffron-light border border-saffron/30 text-charcoal text-sm">
            Something went wrong. Please try again.
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {/* Full Name */}
          <div>
            <label htmlFor="full_name" className="block text-xs font-medium text-mid uppercase tracking-wide mb-1.5">
              Full Name <span className="text-saffron">*</span>
            </label>
            <input
              id="full_name"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              className={`w-full px-4 py-3 rounded-xl border text-charcoal bg-white text-sm placeholder:text-border focus:outline-none focus:ring-2 transition
                ${errors.full_name
                  ? "border-saffron ring-saffron/20"
                  : "border-border focus:border-saffron focus:ring-saffron/20"}`}
              {...register("full_name")}
            />
            {errors.full_name && (
              <p role="alert" className="mt-1.5 text-xs text-saffron">{errors.full_name.message}</p>
            )}
          </div>

          {/* Mobile */}
          <div>
            <label htmlFor="mobile" className="block text-xs font-medium text-mid uppercase tracking-wide mb-1.5">
              Mobile Number <span className="text-saffron">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-mid text-sm select-none">+91</span>
              <input
                id="mobile"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="10-digit mobile"
                maxLength={10}
                className={`w-full pl-12 pr-4 py-3 rounded-xl border text-charcoal bg-white text-sm placeholder:text-border focus:outline-none focus:ring-2 transition
                  ${errors.mobile
                    ? "border-saffron ring-saffron/20"
                    : "border-border focus:border-saffron focus:ring-saffron/20"}`}
                {...register("mobile")}
              />
            </div>
            {errors.mobile && (
              <p role="alert" className="mt-1.5 text-xs text-saffron">{errors.mobile.message}</p>
            )}
          </div>

          {/* Date of Birth */}
          <div>
            <label htmlFor="date_of_birth" className="block text-xs font-medium text-mid uppercase tracking-wide mb-1.5">
              Date of Birth <span className="text-saffron">*</span>
            </label>
            <input
              id="date_of_birth"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              min="1924-01-01"
              className={`w-full px-4 py-3 rounded-xl border text-charcoal bg-white text-sm focus:outline-none focus:ring-2 transition
                ${errors.date_of_birth
                  ? "border-saffron ring-saffron/20"
                  : "border-border focus:border-saffron focus:ring-saffron/20"}`}
              {...register("date_of_birth")}
            />
            {errors.date_of_birth && (
              <p role="alert" className="mt-1.5 text-xs text-saffron">{errors.date_of_birth.message}</p>
            )}
          </div>

          {/* Anniversary Date (optional) */}
          <div>
            <label htmlFor="anniversary_date" className="block text-xs font-medium text-mid uppercase tracking-wide mb-1.5">
              Anniversary Date <span className="text-mid font-normal normal-case">(optional)</span>
            </label>
            <input
              id="anniversary_date"
              type="date"
              max={new Date().toISOString().split("T")[0]}
              min="1900-01-01"
              className={`w-full px-4 py-3 rounded-xl border text-charcoal bg-white text-sm focus:outline-none focus:ring-2 transition
                ${errors.anniversary_date
                  ? "border-saffron ring-saffron/20"
                  : "border-border focus:border-saffron focus:ring-saffron/20"}`}
              {...register("anniversary_date")}
            />
            {errors.anniversary_date && (
              <p role="alert" className="mt-1.5 text-xs text-saffron">{errors.anniversary_date.message}</p>
            )}
          </div>

          {/* Email (optional) */}
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-mid uppercase tracking-wide mb-1.5">
              Email Address <span className="text-mid font-normal normal-case">(optional)</span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="your@email.com"
              className={`w-full px-4 py-3 rounded-xl border text-charcoal bg-white text-sm placeholder:text-border focus:outline-none focus:ring-2 transition
                ${errors.email
                  ? "border-saffron ring-saffron/20"
                  : "border-border focus:border-saffron focus:ring-saffron/20"}`}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="mt-1.5 text-xs text-saffron">{errors.email.message}</p>
            )}
          </div>

          {/* Honeypot — invisible to real users */}
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute opacity-0 pointer-events-none h-0 w-0 overflow-hidden"
            {...register("website")}
          />

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-saffron text-white font-medium text-sm tracking-wide
              hover:bg-saffron-dark active:scale-[0.98] transition disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {isSubmitting ? "Claiming…" : "Claim my discount →"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-mid">
          One discount per mobile number. By submitting you agree to our{" "}
          <a href="/#privacy" className="underline hover:text-charcoal transition">
            privacy notice
          </a>
          .
        </p>
      </div>
    </main>
  );
}
