import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { CustomerUpdateSchema } from "@/lib/schemas";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await params;
  const customer = await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true, full_name: true, mobile: true, email: true,
      date_of_birth: true, anniversary_date: true,
      promo_code: true, discount_pct: true, coupon_status: true,
      campaign_id: true, registered_at: true, updated_at: true,
    },
  });

  if (!customer) {
    return NextResponse.json({ success: false, error: "NOT_FOUND" }, { status: 404 });
  }
  return NextResponse.json({ success: true, customer });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = CustomerUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, error: "VALIDATION_ERROR", details: parsed.error.flatten() },
      { status: 422 }
    );
  }

  // Build update payload — only include defined fields
  const data: Record<string, unknown> = {};
  if (parsed.data.full_name  !== undefined) data.full_name  = parsed.data.full_name;
  if (parsed.data.email       !== undefined) data.email      = parsed.data.email || null;
  if (parsed.data.coupon_status !== undefined) data.coupon_status = parsed.data.coupon_status;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ success: false, error: "NO_CHANGES" }, { status: 400 });
  }

  try {
    const customer = await prisma.customer.update({
      where: { id },
      data,
      select: {
        id: true, full_name: true, mobile: true, email: true,
        promo_code: true, discount_pct: true, coupon_status: true,
        registered_at: true, updated_at: true,
      },
    });
    return NextResponse.json({ success: true, customer });
  } catch {
    return NextResponse.json({ success: false, error: "NOT_FOUND" }, { status: 404 });
  }
}
