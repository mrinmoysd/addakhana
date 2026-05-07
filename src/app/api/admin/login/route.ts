import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { signAdminToken, setAuthCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminLoginSchema } from "@/lib/schemas";
import { getLoginRatelimit } from "@/lib/ratelimit";

function getClientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    req.headers.get("x-real-ip") ??
    "unknown"
  );
}

export async function POST(req: NextRequest) {
  const rl = getLoginRatelimit();
  if (rl) {
    const ip = getClientIp(req);
    const { success: withinLimit } = await rl.limit(ip);
    if (!withinLimit) {
      return NextResponse.json({ success: false, error: "RATE_LIMITED" }, { status: 429 });
    }
  }

  const body = await req.json().catch(() => null);
  const parsed = AdminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ success: false, error: "VALIDATION_ERROR" }, { status: 422 });
  }

  const { username, password } = parsed.data;

  const admin = await prisma.adminUser.findUnique({
    where: { username },
  });

  if (!admin) {
    return NextResponse.json(
      { success: false, error: "INVALID_CREDENTIALS" },
      { status: 401 }
    );
  }

  const passwordMatch = await bcrypt.compare(password, admin.password_hash);

  if (!passwordMatch) {
    return NextResponse.json(
      { success: false, error: "INVALID_CREDENTIALS" },
      { status: 401 }
    );
  }

  const token = await signAdminToken({ sub: "admin", username: admin.username });
  const res = NextResponse.json({ success: true }, { status: 200 });
  setAuthCookie(res, token);
  return res;
}
