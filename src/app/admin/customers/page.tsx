import { Suspense } from "react";
import CustomersTable from "@/components/admin/CustomersTable";

export default function CustomersPage() {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-charcoal">Customers</h1>
        <a
          href="/api/admin/export/csv"
          className="px-4 py-2 rounded-xl bg-forest text-white text-sm font-medium hover:opacity-90 transition shrink-0"
        >
          Export CSV
        </a>
      </div>
      <Suspense fallback={<div className="text-mid text-sm">Loading…</div>}>
        <CustomersTable />
      </Suspense>
    </div>
  );
}
