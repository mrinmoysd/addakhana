"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

type Customer = {
  id: string; full_name: string; mobile: string; email: string | null;
  date_of_birth: string | null; anniversary_date: string | null;
  promo_code: string; discount_pct: number; coupon_status: string;
  campaign_id: number; registered_at: string; updated_at: string;
};

const STATUS_OPTIONS = ["active", "used", "expired"] as const;
const STATUS_STYLES: Record<string, string> = {
  active:  "bg-forest-light text-forest",
  used:    "bg-gold-light text-gold",
  expired: "bg-border text-mid",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-widest text-mid mb-1">{label}</p>
      {children}
    </div>
  );
}

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string>("active");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/admin/customers/${id}`)
      .then((r) => {
        if (r.status === 404) { setNotFound(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (!data) return;
        const c: Customer = data.customer;
        setCustomer(c);
        setFullName(c.full_name);
        setEmail(c.email ?? "");
        setStatus(c.coupon_status);
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    const res = await fetch(`/api/admin/customers/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        full_name: fullName.trim(),
        email: email.trim() || null,
        coupon_status: status,
      }),
    });

    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error === "VALIDATION_ERROR" ? "Invalid input — check fields and try again." : "Save failed. Please try again.");
      return;
    }

    setCustomer(data.customer);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-mid text-sm">Loading…</div>
    );
  }

  if (notFound || !customer) {
    return (
      <div className="py-20 text-center">
        <p className="text-mid mb-4">Customer not found.</p>
        <Link href="/admin/customers" className="text-saffron text-sm underline">
          Back to customers
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => router.back()}
          className="text-mid hover:text-charcoal transition"
          aria-label="Back"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div>
          <h1 className="text-2xl font-medium text-charcoal">{customer.full_name}</h1>
          <p className="text-xs text-mid mt-0.5">Customer ID: {customer.id}</p>
        </div>
      </div>

      {/* Read-only info card */}
      <div className="bg-white rounded-2xl border border-border p-6 mb-4 grid grid-cols-2 gap-5">
        <Field label="Mobile">
          <p className="font-mono text-sm text-charcoal">{customer.mobile}</p>
        </Field>
        <Field label="Promo Code">
          <span className="font-mono text-xs bg-gold-light border border-gold/30 px-2 py-0.5 rounded">
            {customer.promo_code}
          </span>
        </Field>
        <Field label="Date of Birth">
          <p className="text-sm text-charcoal">
            {customer.date_of_birth
              ? new Date(customer.date_of_birth).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : <span className="text-mid italic">Not provided</span>}
          </p>
        </Field>
        <Field label="Anniversary">
          <p className="text-sm text-charcoal">
            {customer.anniversary_date
              ? new Date(customer.anniversary_date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
              : <span className="text-mid italic">Not provided</span>}
          </p>
        </Field>
        <Field label="Discount">
          <p className="text-saffron font-medium text-sm">{customer.discount_pct}%</p>
        </Field>
        <Field label="Registered">
          <p className="text-sm text-mid">
            {new Date(customer.registered_at).toLocaleDateString("en-IN", {
              day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </Field>
        <Field label="Last Updated">
          <p className="text-sm text-mid">
            {new Date(customer.updated_at).toLocaleDateString("en-IN", {
              day: "numeric", month: "long", year: "numeric",
            })}
          </p>
        </Field>
        <Field label="Campaign">
          <p className="text-sm text-mid">#{customer.campaign_id}</p>
        </Field>
      </div>

      {/* Edit form */}
      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-border p-6 space-y-5">
        <h2 className="text-sm font-medium text-charcoal">Edit Details</h2>

        <div>
          <label htmlFor="full_name" className="block text-xs font-medium uppercase tracking-widest text-mid mb-1">
            Full Name
          </label>
          <input
            id="full_name"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            minLength={2}
            maxLength={100}
            required
            className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-saffron"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-medium uppercase tracking-widest text-mid mb-1">
            Email <span className="normal-case font-normal">(optional)</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="customer@example.com"
            className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-saffron"
          />
        </div>

        <div>
          <label htmlFor="status" className="block text-xs font-medium uppercase tracking-widest text-mid mb-1">
            Coupon Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
          <div className="mt-2">
            <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[status] ?? ""}`}>
              {status}
            </span>
          </div>
        </div>

        {error && (
          <p className="text-sm text-saffron">{error}</p>
        )}

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2 rounded-xl bg-saffron text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
          {saved && (
            <span className="text-sm text-forest font-medium">Saved!</span>
          )}
        </div>
      </form>
    </div>
  );
}
