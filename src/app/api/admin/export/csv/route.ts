import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

function escapeCsv(value: string | null | undefined): string {
  if (value == null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const campaign = await prisma.campaign.findFirst({
    where: { is_active: true },
    select: { id: true },
  });

  const customers = await prisma.customer.findMany({
    where: campaign ? { campaign_id: campaign.id } : {},
    orderBy: { registered_at: "asc" },
    select: {
      full_name: true, mobile: true, email: true,
      date_of_birth: true, anniversary_date: true,
      promo_code: true, discount_pct: true, coupon_status: true,
      registered_at: true, campaign_id: true,
    },
  });

  const header = "Full Name,Mobile,Email,Date of Birth,Anniversary Date,Promo Code,Discount %,Status,Registered At,Campaign ID";
  const rows = customers.map((c) =>
    [
      escapeCsv(c.full_name),
      escapeCsv(c.mobile),
      escapeCsv(c.email),
      c.date_of_birth ? c.date_of_birth.toISOString().split("T")[0] : "",
      c.anniversary_date ? c.anniversary_date.toISOString().split("T")[0] : "",
      escapeCsv(c.promo_code),
      c.discount_pct,
      c.coupon_status,
      c.registered_at.toISOString(),
      c.campaign_id,
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  const filename = `addakhana-customers-${new Date().toISOString().slice(0, 10)}.csv`;

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
