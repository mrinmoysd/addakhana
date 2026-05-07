"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

type Customer = {
  id: string; full_name: string; mobile: string; email: string | null;
  date_of_birth: string | null; anniversary_date: string | null;
  promo_code: string; discount_pct: number; coupon_status: string; registered_at: string;
};
type Pagination = { page: number; limit: number; total: number; pages: number };

const STATUS_STYLES: Record<string, string> = {
  active:  "bg-forest-light text-forest",
  used:    "bg-gold-light text-gold",
  expired: "bg-border text-mid",
};

const SORT_OPTIONS = [
  { value: "registered_at", label: "Date (newest)" },
  { value: "full_name",     label: "Name (A–Z)" },
  { value: "discount_pct",  label: "Discount %" },
  { value: "coupon_status", label: "Status" },
];

export default function CustomersTable() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("registered_at");
  const [order, setOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page), limit: "50", search, sortBy, order,
      });
      const res = await fetch(`/api/admin/customers?${params}`);
      if (!res.ok) return;
      const data = await res.json();
      setCustomers(data.customers);
      setPagination(data.pagination);
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, order]);

  useEffect(() => { fetchCustomers(); }, [fetchCustomers]);

  // Reset to page 1 on search change
  useEffect(() => { setPage(1); }, [search, sortBy, order]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white rounded-2xl border border-border px-4 py-3 flex flex-wrap gap-3 items-center">
        <input
          type="search"
          placeholder="Search name, mobile or promo code…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-border text-sm focus:outline-none focus:border-saffron"
        />
        <select
          value={`${sortBy}:${order}`}
          onChange={(e) => {
            const [s, o] = e.target.value.split(":");
            setSortBy(s); setOrder(o);
          }}
          className="px-3 py-2 rounded-lg border border-border text-sm focus:outline-none"
        >
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={`${value}:desc`} value={`${value}:desc`}>{label} ↓</option>
          ))}
          {SORT_OPTIONS.map(({ value, label }) => (
            <option key={`${value}:asc`} value={`${value}:asc`}>{label} ↑</option>
          ))}
        </select>
        {pagination && (
          <span className="text-xs text-mid w-full sm:w-auto sm:ml-auto">
            {pagination.total} customer{pagination.total !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div className="bg-white rounded-2xl border border-border divide-y divide-border animate-pulse">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-4 py-4 flex gap-3 items-center">
              <div className="flex-1 space-y-2">
                <div className="h-3.5 w-32 bg-border rounded" />
                <div className="h-3 w-24 bg-border rounded" />
              </div>
              <div className="h-5 w-14 bg-border rounded-full" />
            </div>
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && customers.length === 0 && (
        <div className="bg-white rounded-2xl border border-border py-16 text-center">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mx-auto mb-3 text-border" aria-hidden="true">
            <circle cx="20" cy="15" r="7" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M6 36c0-7.732 6.268-14 14-14s14 6.268 14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <p className="text-mid text-sm">No customers found.</p>
        </div>
      )}

      {!loading && customers.length > 0 && (
        <>
          {/* Mobile: card list */}
          <div className="md:hidden space-y-3">
            {customers.map((c) => (
              <div key={c.id} className="bg-white rounded-2xl border border-border px-4 py-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-medium text-charcoal text-sm leading-snug">{c.full_name}</p>
                  <span className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[c.coupon_status] ?? ""}`}>
                    {c.coupon_status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-mid mb-3">
                  <span className="font-mono">{c.mobile}</span>
                  <span className="font-medium text-saffron">{c.discount_pct}% off</span>
                  {c.date_of_birth && (
                    <span>
                      DOB: {new Date(c.date_of_birth).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  )}
                  <span>
                    {new Date(c.registered_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs bg-gold-light border border-gold/30 px-2 py-0.5 rounded">
                    {c.promo_code}
                  </span>
                  <Link href={`/admin/customers/${c.id}`} className="text-saffron text-xs font-medium underline hover:text-saffron-dark">
                    Edit →
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block bg-white rounded-2xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F7F4F1] border-b border-border">
                  <tr>
                    {["Name", "Mobile", "Promo Code", "Discount", "Status", "Registered", ""].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-mid whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {customers.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F7F4F1] transition">
                      <td className="px-4 py-3 font-medium text-charcoal">{c.full_name}</td>
                      <td className="px-4 py-3 text-mid font-mono text-xs">{c.mobile}</td>
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs bg-gold-light border border-gold/30 px-2 py-0.5 rounded">
                          {c.promo_code}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-saffron">{c.discount_pct}%</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[c.coupon_status] ?? ""}`}>
                          {c.coupon_status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-mid text-xs whitespace-nowrap">
                        {new Date(c.registered_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <Link href={`/admin/customers/${c.id}`} className="text-saffron text-xs underline hover:text-saffron-dark">
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Pagination */}
      {pagination && pagination.pages > 1 && (
        <div className="flex justify-center items-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
            className="px-4 py-2 rounded-lg border border-border text-sm disabled:opacity-40 hover:bg-white transition"
          >
            Previous
          </button>
          <span className="px-3 py-2 text-sm text-mid">
            {page} / {pagination.pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages || loading}
            className="px-4 py-2 rounded-lg border border-border text-sm disabled:opacity-40 hover:bg-white transition"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
