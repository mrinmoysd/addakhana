import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const campaign = await prisma.campaign.findFirst({
    where: { is_active: true },
    select: { id: true, target_count: true, target_avg_pct: true },
  });

  if (!campaign) {
    return NextResponse.json({
      total_customers: 0, avg_discount: 0, campaign_fill_pct: 0,
      target_count: 0, target_avg_pct: 0, distribution: [],
    });
  }

  const customers = await prisma.customer.findMany({
    where: { campaign_id: campaign.id },
    select: { discount_pct: true },
  });

  const total = customers.length;
  const sumDiscount = customers.reduce((s, c) => s + c.discount_pct, 0);
  const avgDiscount = total > 0 ? Math.round((sumDiscount / total) * 10) / 10 : 0;
  const fillPct = Math.round((total / campaign.target_count) * 100);

  // Build histogram — buckets matching the spec
  const BUCKETS = [
    { label: "1–4%",  min: 1,  max: 4  },
    { label: "5–7%",  min: 5,  max: 7  },
    { label: "8–12%", min: 8,  max: 12 },
    { label: "13–16%",min: 13, max: 16 },
    { label: "17–20%",min: 17, max: 20 },
  ];

  const distribution = BUCKETS.map(({ label, min, max }) => ({
    label,
    count: customers.filter((c) => c.discount_pct >= min && c.discount_pct <= max).length,
    min, max,
  }));

  // Per-value breakdown (1–20)
  const perValue: Record<number, number> = {};
  for (const c of customers) {
    perValue[c.discount_pct] = (perValue[c.discount_pct] ?? 0) + 1;
  }
  const valueBreakdown = Array.from({ length: 20 }, (_, i) => ({
    value: i + 1,
    count: perValue[i + 1] ?? 0,
  }));

  return NextResponse.json({
    total_customers: total,
    avg_discount: avgDiscount,
    campaign_fill_pct: fillPct,
    target_count: campaign.target_count,
    target_avg_pct: campaign.target_avg_pct,
    slots_remaining: campaign.target_count - total,
    distribution,
    value_breakdown: valueBreakdown,
  });
}
