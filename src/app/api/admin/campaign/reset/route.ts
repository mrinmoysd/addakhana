import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resetCampaign, seedNewCampaign } from "@/lib/campaign";
import { requireAdmin } from "@/lib/auth";

const ResetSchema = z.object({
  target_count: z.number().int().min(1).max(10000),
  target_avg_pct: z.number().int().min(1).max(20),
  // Explicit confirmation body param prevents accidental resets
  confirm: z.literal(true),
});

export async function POST(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const body = await req.json().catch(() => null);
  const parsed = ResetSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "VALIDATION_ERROR", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  const { target_count, target_avg_pct } = parsed.data;

  try {
    const { campaignId } = await resetCampaign(target_count, target_avg_pct);
    return NextResponse.json({ success: true, campaignId }, { status: 201 });
  } catch (err) {
    console.error("[campaign/reset]", err);
    return NextResponse.json(
      { success: false, error: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/campaign/seed — seeds the very first campaign (no reset needed).
 * Used during initial deployment setup.
 */
export async function PUT(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const body = await req.json().catch(() => null);
  const parsed = z
    .object({
      target_count: z.number().int().min(1).max(10000).default(500),
      target_avg_pct: z.number().int().min(1).max(20).default(10),
    })
    .safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "VALIDATION_ERROR", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  try {
    const { campaignId } = await seedNewCampaign(
      parsed.data.target_count,
      parsed.data.target_avg_pct
    );
    return NextResponse.json({ success: true, campaignId }, { status: 201 });
  } catch (err) {
    console.error("[campaign/seed]", err);
    return NextResponse.json(
      { success: false, error: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
