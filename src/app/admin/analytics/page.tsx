"use client";

import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

type AnalyticsData = {
  total_customers: number;
  avg_discount: number;
  campaign_fill_pct: number;
  target_count: number;
  target_avg_pct: number;
  slots_remaining: number;
  distribution: { label: string; count: number; min: number; max: number }[];
  value_breakdown: { value: number; count: number }[];
};

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-white rounded-2xl border border-border p-5">
      <p className="text-xs font-medium uppercase tracking-widest text-mid mb-2">{label}</p>
      <p className="text-3xl font-medium text-charcoal leading-none">{value}</p>
      {sub && <p className="text-xs text-mid mt-1.5">{sub}</p>}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"buckets" | "values">("buckets");

  useEffect(() => {
    fetch("/api/admin/analytics")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="animate-pulse space-y-4">
        <div className="h-7 w-36 bg-border rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-white border border-border rounded-2xl" />
          ))}
        </div>
        <div className="h-80 bg-white border border-border rounded-2xl" />
      </div>
    );
  }

  if (!data || data.total_customers === 0) {
    return (
      <div>
        <h1 className="text-2xl font-medium text-charcoal mb-6">Analytics</h1>
        <div className="bg-white rounded-2xl border border-border p-8 text-center">
          <p className="text-mid text-sm">No customers registered yet. Analytics will appear once registrations start.</p>
        </div>
      </div>
    );
  }

  const chartData = view === "buckets"
    ? data.distribution
    : data.value_breakdown.filter((d) => d.count > 0).map((d) => ({ label: `${d.value}%`, count: d.count }));

  const SAFFRON = "#C8441A";
  const maxCount = Math.max(...chartData.map((d) => d.count));

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-6">
        <h1 className="text-2xl font-medium text-charcoal">Analytics</h1>
        <span className="text-xs text-mid">
          Target avg: {data.target_avg_pct}% · Actual avg: {data.avg_discount}%
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Customers" value={`${data.total_customers}`} sub={`of ${data.target_count}`} />
        <StatCard label="Slots Remaining" value={`${data.slots_remaining}`} />
        <StatCard label="Avg Discount" value={`${data.avg_discount}%`} sub={`Target: ${data.target_avg_pct}%`} />
        <StatCard label="Campaign Fill" value={`${data.campaign_fill_pct}%`} sub="of target" />
      </div>

      {/* Chart card */}
      <div className="bg-white rounded-2xl border border-border p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-sm font-medium text-charcoal">Discount Distribution</h2>
          <div className="flex gap-1 bg-[#F7F4F1] rounded-lg p-1">
            <button
              onClick={() => setView("buckets")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                view === "buckets" ? "bg-white text-charcoal shadow-sm" : "text-mid hover:text-charcoal"
              }`}
            >
              Buckets
            </button>
            <button
              onClick={() => setView("values")}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                view === "values" ? "bg-white text-charcoal shadow-sm" : "text-mid hover:text-charcoal"
              }`}
            >
              Per Value
            </button>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E8DDD4" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#6B5A4A" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: "#6B5A4A" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "#F7F4F1" }}
              contentStyle={{
                border: "1px solid #E8DDD4",
                borderRadius: 8,
                fontSize: 12,
                color: "#1C1208",
              }}
              formatter={(value) => [`${value} customers`, "Count"]}
            />
            <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={64}>
              {chartData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={entry.count === maxCount ? SAFFRON : "#E8DDD4"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        <p className="text-xs text-mid text-center mt-3">
          Most common discount bucket is highlighted in saffron
        </p>
      </div>

      {/* Distribution table */}
      <div className="bg-white rounded-2xl border border-border overflow-hidden mt-4">
        <table className="w-full text-sm">
          <thead className="bg-[#F7F4F1] border-b border-border">
            <tr>
              {["Bucket", "Count", "Share"].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-mid">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.distribution.map((row) => {
              const share = data.total_customers > 0
                ? Math.round((row.count / data.total_customers) * 100)
                : 0;
              return (
                <tr key={row.label} className="hover:bg-[#F7F4F1] transition">
                  <td className="px-4 py-3 font-medium text-charcoal">{row.label}</td>
                  <td className="px-4 py-3 text-mid">{row.count}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 bg-border rounded-full flex-1 max-w-24">
                        <div
                          className="h-full bg-saffron rounded-full"
                          style={{ width: `${share}%` }}
                        />
                      </div>
                      <span className="text-xs text-mid w-8 text-right">{share}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
