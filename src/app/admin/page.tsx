import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getStats() {
  const campaign = await prisma.campaign.findFirst({
    where: { is_active: true },
    select: { id: true, target_count: true, target_avg_pct: true, started_at: true },
  });
  if (!campaign) return null;

  const [total, sumResult] = await Promise.all([
    prisma.customer.count({ where: { campaign_id: campaign.id } }),
    prisma.customer.aggregate({
      where: { campaign_id: campaign.id },
      _avg: { discount_pct: true },
      _sum: { discount_pct: true },
    }),
  ]);

  return {
    campaign,
    total,
    slotsRemaining: campaign.target_count - total,
    avgDiscount: sumResult._avg.discount_pct
      ? Math.round(sumResult._avg.discount_pct * 10) / 10
      : 0,
    fillPct: Math.round((total / campaign.target_count) * 100),
  };
}

function StatCard({ label, value, sub, accent = false }: {
  label: string; value: string; sub?: string; accent?: boolean;
}) {
  return (
    <div className={`rounded-2xl border p-6 ${accent ? "bg-saffron border-saffron text-white" : "bg-white border-border"}`}>
      <p className={`text-xs font-medium uppercase tracking-widest mb-2 ${accent ? "text-white/70" : "text-mid"}`}>
        {label}
      </p>
      <p className={`text-4xl font-medium leading-none ${accent ? "text-white" : "text-charcoal"}`}>
        {value}
      </p>
      {sub && <p className={`text-sm mt-2 ${accent ? "text-white/70" : "text-mid"}`}>{sub}</p>}
    </div>
  );
}

export default async function AdminDashboard() {
  const stats = await getStats();

  if (!stats) {
    return (
      <div>
        <h1 className="text-2xl font-medium text-charcoal mb-6">Dashboard</h1>
        <div className="bg-white rounded-2xl border border-border p-8 text-center">
          <p className="text-mid mb-4">No active campaign found.</p>
          <a href="/admin/campaign" className="text-sm text-saffron underline">
            Set up a campaign →
          </a>
        </div>
      </div>
    );
  }

  const { campaign, total, slotsRemaining, avgDiscount, fillPct } = stats;
  const isOpen = slotsRemaining > 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-medium text-charcoal">Dashboard</h1>
        <span className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wide
          ${isOpen ? "bg-forest-light text-forest" : "bg-saffron-light text-saffron"}`}>
          {isOpen ? "Campaign open" : "Campaign closed"}
        </span>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Customers" value={`${total}`} sub={`of ${campaign.target_count}`} accent />
        <StatCard label="Slots Remaining" value={`${slotsRemaining}`} />
        <StatCard label="Avg Discount" value={`${avgDiscount}%`} sub={`Target: ${campaign.target_avg_pct}%`} />
        <StatCard label="Campaign Fill" value={`${fillPct}%`} sub="of target" />
      </div>

      {/* Progress bar */}
      <div className="bg-white rounded-2xl border border-border p-6 mb-6">
        <div className="flex justify-between text-sm mb-3">
          <span className="font-medium text-charcoal">Campaign Progress</span>
          <span className="text-mid">{total} / {campaign.target_count} slots filled</span>
        </div>
        <div className="h-3 bg-border rounded-full overflow-hidden">
          <div
            className="h-full bg-saffron rounded-full transition-all"
            style={{ width: `${Math.min(fillPct, 100)}%` }}
          />
        </div>
        <p className="text-xs text-mid mt-2">
          Campaign started {new Date(campaign.started_at).toLocaleDateString("en-IN", {
            day: "numeric", month: "long", year: "numeric",
          })}
        </p>
      </div>

      {/* Quick links */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { href: "/admin/customers", label: "View all customers", icon: "👥" },
          { href: "/admin/analytics", label: "Discount analytics", icon: "📊" },
          { href: "/admin/campaign", label: "Manage campaign", icon: "⚙️" },
        ].map(({ href, label, icon }) => (
          <a
            key={href}
            href={href}
            className="flex items-center gap-3 bg-white rounded-2xl border border-border px-5 py-4 hover:border-saffron/40 hover:shadow-sm transition"
          >
            <span className="text-2xl">{icon}</span>
            <span className="text-sm font-medium text-charcoal">{label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
