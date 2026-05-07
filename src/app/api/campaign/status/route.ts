import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const campaign = await prisma.campaign.findFirst({
    where: { is_active: true },
    select: {
      id: true,
      target_count: true,
      target_avg_pct: true,
      is_active: true,
      started_at: true,
      _count: { select: { customers: true } },
    },
  });

  if (!campaign) {
    return NextResponse.json({
      is_active: false,
      slots_filled: 0,
      slots_remaining: 0,
      target_count: 0,
    });
  }

  const slots_filled = campaign._count.customers;
  const slots_remaining = campaign.target_count - slots_filled;

  return NextResponse.json({
    is_active: campaign.is_active && slots_remaining > 0,
    campaign_id: campaign.id,
    slots_filled,
    slots_remaining,
    target_count: campaign.target_count,
    target_avg_pct: campaign.target_avg_pct,
    started_at: campaign.started_at,
  });
}
