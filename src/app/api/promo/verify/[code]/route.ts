import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!code || !/^ADDA-[A-Z0-9]{6}$/i.test(code)) {
    return NextResponse.json(
      { valid: false, error: "INVALID_FORMAT" },
      { status: 400 }
    );
  }

  const customer = await prisma.customer.findUnique({
    where: { promo_code: code.toUpperCase() },
    select: {
      promo_code: true,
      discount_pct: true,
      coupon_status: true,
      full_name: true,
    },
  });

  if (!customer) {
    return NextResponse.json({ valid: false, error: "NOT_FOUND" }, { status: 404 });
  }

  return NextResponse.json({
    valid: customer.coupon_status === "active",
    promo_code: customer.promo_code,
    discount_pct: customer.discount_pct,
    status: customer.coupon_status,
    // Staff need enough info to verify; no mobile/email exposed
    customer_name: customer.full_name,
  });
}
