"use client";

import { useState, useEffect } from "react";

type Campaign = {
  id: number; target_count: number; target_avg_pct: number;
  is_active: boolean; started_at: string;
} | null;

type CampaignStatus = {
  campaign: Campaign;
  total_customers: number;
};

function InputField({
  id, label, value, onChange, min, max, hint,
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; min: number; max: number; hint?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium uppercase tracking-widest text-mid mb-1">
        {label}
      </label>
      <input
        id={id}
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        min={min}
        max={max}
        required
        className="w-full px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-saffron"
      />
      {hint && <p className="text-xs text-mid mt-1">{hint}</p>}
    </div>
  );
}

function ConfirmModal({
  customerCount,
  onConfirm,
  onCancel,
  loading,
}: {
  customerCount: number;
  onConfirm: () => void;
  onCancel: () => void;
  loading: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl border border-border shadow-xl max-w-md w-full mx-4 p-6">
        <div className="w-12 h-12 rounded-full bg-saffron-light flex items-center justify-center mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 9v4M12 17h.01" stroke="#C8441A" strokeWidth="2" strokeLinecap="round"/>
            <circle cx="12" cy="12" r="9" stroke="#C8441A" strokeWidth="2"/>
          </svg>
        </div>
        <h2 className="text-lg font-medium text-charcoal mb-2">Reset campaign?</h2>
        <p className="text-sm text-mid mb-6">
          This will permanently delete{" "}
          <strong className="text-charcoal">{customerCount} customer record{customerCount !== 1 ? "s" : ""}</strong>{" "}
          and all associated data, then generate a fresh discount pool. This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-xl border border-border text-sm text-charcoal hover:bg-[#F7F4F1] transition disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="flex-1 px-4 py-2 rounded-xl bg-saffron text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
          >
            {loading ? "Resetting…" : "Yes, reset campaign"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CampaignPage() {
  const [status, setStatus] = useState<CampaignStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [targetCount, setTargetCount] = useState("500");
  const [targetAvgPct, setTargetAvgPct] = useState("10");

  const [showConfirm, setShowConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function loadStatus() {
    const r = await fetch("/api/admin/analytics");
    if (!r.ok) return;
    const data = await r.json();
    setStatus({
      campaign: data.target_count > 0
        ? { id: 0, target_count: data.target_count, target_avg_pct: data.target_avg_pct, is_active: true, started_at: "" }
        : null,
      total_customers: data.total_customers,
    });
    if (data.target_count > 0) {
      setTargetCount(String(data.target_count));
      setTargetAvgPct(String(data.target_avg_pct));
    }
  }

  useEffect(() => {
    loadStatus().finally(() => setLoading(false));
  }, []);

  function validate(): string | null {
    const count = Number(targetCount);
    const avg = Number(targetAvgPct);
    if (!Number.isInteger(count) || count < 1 || count > 10000) return "Target count must be 1–10000.";
    if (!Number.isInteger(avg) || avg < 1 || avg > 20) return "Target average must be 1–20%.";
    return null;
  }

  async function handleSeed(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setSeeding(true);
    setError(null);
    setSuccess(null);

    const res = await fetch("/api/admin/campaign/reset", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_count: Number(targetCount),
        target_avg_pct: Number(targetAvgPct),
      }),
    });
    const data = await res.json();
    setSeeding(false);
    if (!res.ok) {
      setError(data.error === "INTERNAL_ERROR" ? "Pool generation failed — try different parameters." : "Failed to seed campaign.");
      return;
    }
    setSuccess(`Campaign #${data.campaignId} seeded with ${targetCount} discount slots.`);
    await loadStatus();
  }

  async function handleResetConfirm() {
    const err = validate();
    if (err) { setShowConfirm(false); setError(err); return; }
    setResetting(true);
    setError(null);
    setSuccess(null);

    const res = await fetch("/api/admin/campaign/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        target_count: Number(targetCount),
        target_avg_pct: Number(targetAvgPct),
        confirm: true,
      }),
    });
    const data = await res.json();
    setResetting(false);
    setShowConfirm(false);
    if (!res.ok) {
      setError(data.error === "INTERNAL_ERROR" ? "Pool generation failed — try different parameters." : "Reset failed.");
      return;
    }
    setSuccess(`Campaign reset! New campaign #${data.campaignId} has ${targetCount} fresh slots.`);
    await loadStatus();
  }

  function handleResetClick(e: React.FormEvent) {
    e.preventDefault();
    const err = validate();
    if (err) { setError(err); return; }
    setError(null);
    setShowConfirm(true);
  }

  if (loading) {
    return (
      <div className="max-w-xl animate-pulse space-y-4">
        <div className="h-7 w-36 bg-border rounded-xl" />
        <div className="h-24 bg-white border border-border rounded-2xl" />
        <div className="h-64 bg-white border border-border rounded-2xl" />
      </div>
    );
  }

  const hasCampaign = status?.campaign != null;
  const customerCount = status?.total_customers ?? 0;

  return (
    <div className="max-w-xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-charcoal">Campaign</h1>
        {hasCampaign && (
          <span className="px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide bg-forest-light text-forest">
            Active
          </span>
        )}
      </div>

      {/* Current campaign info */}
      {hasCampaign && status?.campaign && (
        <div className="bg-white rounded-2xl border border-border p-5 mb-4 grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-mid mb-1">Target Slots</p>
            <p className="text-xl font-medium text-charcoal">{status.campaign.target_count}</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-mid mb-1">Target Avg</p>
            <p className="text-xl font-medium text-charcoal">{status.campaign.target_avg_pct}%</p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-mid mb-1">Registered</p>
            <p className="text-xl font-medium text-charcoal">{customerCount}</p>
          </div>
        </div>
      )}

      {/* Success / error banners */}
      {success && (
        <div className="bg-forest-light text-forest text-sm rounded-xl px-4 py-3 mb-4">
          {success}
        </div>
      )}
      {error && (
        <div className="bg-saffron-light text-saffron text-sm rounded-xl px-4 py-3 mb-4">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <h2 className="text-sm font-medium text-charcoal mb-5">
          {hasCampaign ? "Reset Campaign" : "Seed First Campaign"}
        </h2>

        <form className="space-y-5">
          <InputField
            id="target_count"
            label="Target Slots"
            value={targetCount}
            onChange={setTargetCount}
            min={1}
            max={10000}
            hint="Total number of discount codes to generate (1–10,000)"
          />
          <InputField
            id="target_avg_pct"
            label="Target Average Discount %"
            value={targetAvgPct}
            onChange={setTargetAvgPct}
            min={1}
            max={20}
            hint="Bell-curve pool will average to this value (1–20%)"
          />

          {hasCampaign && customerCount > 0 && (
            <div className="bg-[#FFF9F2] border border-gold/30 rounded-xl px-4 py-3 text-sm text-mid">
              <strong className="text-charcoal">Export first:</strong> Reset will delete all {customerCount} existing customer records.{" "}
              <a href="/api/admin/export/csv" className="text-saffron underline">
                Download CSV backup →
              </a>
            </div>
          )}

          {hasCampaign ? (
            <button
              type="submit"
              onClick={handleResetClick}
              disabled={resetting}
              className="w-full px-5 py-3 rounded-xl bg-saffron text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
            >
              {resetting ? "Resetting…" : "Reset Campaign"}
            </button>
          ) : (
            <button
              type="submit"
              onClick={handleSeed}
              disabled={seeding}
              className="w-full px-5 py-3 rounded-xl bg-forest text-white text-sm font-medium hover:opacity-90 transition disabled:opacity-50"
            >
              {seeding ? "Seeding…" : "Seed Campaign"}
            </button>
          )}
        </form>
      </div>

      {showConfirm && (
        <ConfirmModal
          customerCount={customerCount}
          onConfirm={handleResetConfirm}
          onCancel={() => setShowConfirm(false)}
          loading={resetting}
        />
      )}
    </div>
  );
}
