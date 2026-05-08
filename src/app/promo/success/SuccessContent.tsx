"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SuccessContent() {
  const params = useSearchParams();
  const router = useRouter();

  const code = params.get("code");
  const pct = params.get("pct");

  useEffect(() => {
    if (!code || !pct) router.replace("/promo");
  }, [code, pct, router]);

  if (!code || !pct) return null;

  const discount = Number(pct);

  return (
    <div className="w-full max-w-md">
      {/* Success card */}
      <div className="bg-white rounded-2xl shadow-md border border-border px-6 py-8 text-center">
        {/* Celebration icon */}
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-forest-light flex items-center justify-center">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <path d="M7 17L13 23L25 10" stroke="#1D6B47" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <p className="text-xs font-medium text-forest uppercase tracking-widest mb-2">
          Your discount is ready!
        </p>

        {/* Discount percentage — large display */}
        <div className="my-5">
          <span className="block text-6xl font-medium text-saffron leading-none">
            {discount}%
          </span>
          <span className="block text-mid text-sm mt-1">off your next order</span>
        </div>

        {/* Promo code chip */}
        <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gold-light border-2 border-gold">
          <span className="text-xl font-medium text-charcoal tracking-widest">{code}</span>
        </div>

        <p className="mt-4 text-xs text-mid">
          Show this code to our team when you order.
        </p>
      </div>

      {/* Redemption instructions */}
      <div className="mt-4 bg-white rounded-2xl border border-border px-6 py-5">
        <h2 className="text-sm font-medium text-charcoal mb-3">How to redeem</h2>
        <ol className="space-y-2 text-sm text-mid list-none">
          {[
            "Visit the Addakhana Bundebaj, Kalna (Opposite Preyoshi Petrol Pump).",
            `Tell our team your code: ${code}`,
            `Get ${discount}% off your total bill — enjoy your meal!`,
          ].map((step, i) => (
            <li key={i} className="flex gap-3 items-start">
              <span className="shrink-0 w-5 h-5 rounded-full bg-saffron-light text-saffron text-xs font-medium flex items-center justify-center mt-0.5">
                {i + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      {/* Screenshot reminder */}
      <p className="mt-4 text-center text-xs text-mid">
        Screenshot this page to save your code. Valid for one use only.
      </p>

      <div className="mt-6 text-center">
        <a
          href="/"
          className="text-sm text-forest underline hover:text-saffron transition"
        >
          ← Back to Addakhana
        </a>
      </div>
    </div>
  );
}
