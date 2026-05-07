import { NextRequest, NextResponse } from "next/server";
import { customAlphabet } from "nanoid";
import { prisma } from "@/lib/prisma";
import { RegisterSchema } from "@/lib/schemas";
import { getRegisterRatelimit } from "@/lib/ratelimit";

const nanoid = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 6);

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  // ── Rate limiting (skipped if Upstash not configured) ─────────────────────
  const rl = getRegisterRatelimit();
  if (rl) {
    const ip = getClientIp(req);
    const { success: withinLimit } = await rl.limit(ip);
    if (!withinLimit) {
      return NextResponse.json(
        { success: false, error: "RATE_LIMITED" },
        { status: 429 }
      );
    }
  }

  // ── Parse + validate body ──────────────────────────────────────────────────
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json(
      { success: false, error: "VALIDATION_ERROR", fields: { _: "Invalid JSON" } },
      { status: 422 }
    );
  }

  const parsed = RegisterSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "VALIDATION_ERROR",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  // ── Honeypot check ─────────────────────────────────────────────────────────
  if (parsed.data.website) {
    // Silently accept but do nothing — bots don't know they were caught
    return NextResponse.json(
      { success: true, promo_code: "ADDA-000000", discount_pct: 10 },
      { status: 201 }
    );
  }

  const { full_name, mobile, email, date_of_birth, anniversary_date } = parsed.data;

  // ── Duplicate mobile check ─────────────────────────────────────────────────
  const existing = await prisma.customer.findUnique({
    where: { mobile },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json(
      { success: false, error: "DUPLICATE_MOBILE" },
      { status: 409 }
    );
  }

  // ── Campaign availability check ────────────────────────────────────────────
  const campaign = await prisma.campaign.findFirst({
    where: { is_active: true },
    select: { id: true, target_count: true },
  });
  if (!campaign) {
    return NextResponse.json(
      { success: false, error: "CAMPAIGN_CLOSED" },
      { status: 410 }
    );
  }

  // ── Claim next available pool slot ────────────────────────────────────────
  // findFirst on is_assigned=false is O(1) via index; sequential, no gaps
  const slot = await prisma.discountPool.findFirst({
    where: { campaign_id: campaign.id, is_assigned: false },
    orderBy: { id: "asc" },
    select: { id: true, discount_value: true },
  });

  if (!slot) {
    // Pool exhausted — mark campaign closed
    await prisma.campaign.update({
      where: { id: campaign.id },
      data: { is_active: false, ended_at: new Date() },
    });
    return NextResponse.json(
      { success: false, error: "CAMPAIGN_CLOSED" },
      { status: 410 }
    );
  }

  // ── Generate unique promo code and persist ─────────────────────────────────
  let promo_code: string = "";
  let attempts = 0;
  const MAX_ATTEMPTS = 5;

  while (attempts < MAX_ATTEMPTS) {
    const candidate = `ADDA-${nanoid()}`;
    const conflict = await prisma.customer.findUnique({
      where: { promo_code: candidate },
      select: { id: true },
    });
    if (!conflict) {
      promo_code = candidate;
      break;
    }
    attempts++;
  }

  if (!promo_code) {
    return NextResponse.json(
      { success: false, error: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }

  // ── Atomic insert + slot claim ─────────────────────────────────────────────
  try {
    const customer = await prisma.$transaction(async (tx) => {
      const newCustomer = await tx.customer.create({
        data: {
          full_name,
          mobile,
          email: email || null,
          date_of_birth: new Date(date_of_birth + "T00:00:00Z"),
          anniversary_date:
            anniversary_date && anniversary_date !== ""
              ? new Date(anniversary_date + "T00:00:00Z")
              : null,
          promo_code,
          discount_pct: slot.discount_value,
          campaign_id: campaign.id,
        },
        select: { id: true, promo_code: true, discount_pct: true },
      });

      await tx.discountPool.update({
        where: { id: slot.id },
        data: { is_assigned: true, assigned_to: newCustomer.id },
      });

      return newCustomer;
    });

    return NextResponse.json(
      {
        success: true,
        promo_code: customer.promo_code,
        discount_pct: customer.discount_pct,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    // P2002 = unique constraint violation (race condition on mobile)
    if (
      err instanceof Error &&
      "code" in err &&
      (err as { code: string }).code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, error: "DUPLICATE_MOBILE" },
        { status: 409 }
      );
    }
    console.error("[/api/register]", err);
    return NextResponse.json(
      { success: false, error: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
