import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const { searchParams } = req.nextUrl;
  const page   = Math.max(1, parseInt(searchParams.get("page")  ?? "1"));
  const limit  = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "50")));
  const search = searchParams.get("search")?.trim() ?? "";
  const sortBy = searchParams.get("sortBy") ?? "registered_at";
  const order  = searchParams.get("order") === "asc" ? "asc" : "desc";

  const ALLOWED_SORT = ["registered_at", "full_name", "discount_pct", "coupon_status", "mobile"];
  const safeSort = ALLOWED_SORT.includes(sortBy) ? sortBy : "registered_at";

  const where = search
    ? {
        OR: [
          { full_name: { contains: search, mode: "insensitive" as const } },
          { mobile:    { contains: search } },
          { promo_code:{ contains: search, mode: "insensitive" as const } },
        ],
      }
    : {};

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { [safeSort]: order },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        full_name: true,
        mobile: true,
        email: true,
        date_of_birth: true,
        anniversary_date: true,
        promo_code: true,
        discount_pct: true,
        coupon_status: true,
        registered_at: true,
        campaign_id: true,
      },
    }),
    prisma.customer.count({ where }),
  ]);

  return NextResponse.json({
    customers,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
}
