import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { generateQRCardSVG, generateQRCardPNG } from "@/lib/qr";

function getOrigin(req: NextRequest): string {
  const url = new URL(req.url);
  const proto =
    req.headers.get("x-forwarded-proto") ?? url.protocol.replace(/:$/, "");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  return `${proto}://${host}`;
}

export async function GET(req: NextRequest) {
  const authError = await requireAdmin(req);
  if (authError) return authError;

  const format = req.nextUrl.searchParams.get("format") ?? "svg";
  const origin = getOrigin(req);
  const promoUrl = `${origin}/promo`;

  if (format === "png") {
    try {
      const buffer = await generateQRCardPNG(promoUrl);
      return new NextResponse(new Uint8Array(buffer), {
        status: 200,
        headers: {
          "Content-Type": "image/png",
          "Content-Disposition": 'attachment; filename="addakhana-qr-card-300dpi.png"',
          "Cache-Control": "no-store",
        },
      });
    } catch (err) {
      console.error("[qr/png]", err);
      return NextResponse.json({ error: "PNG generation failed" }, { status: 500 });
    }
  }

  // SVG (download) or preview (inline, no attachment header)
  try {
    const svg = await generateQRCardSVG(promoUrl);
    const isPreview = format === "preview";
    return new NextResponse(svg, {
      status: 200,
      headers: {
        "Content-Type": "image/svg+xml",
        ...(isPreview ? {} : { "Content-Disposition": 'attachment; filename="addakhana-qr-card.svg"' }),
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[qr/svg]", err);
    return NextResponse.json({ error: "SVG generation failed" }, { status: 500 });
  }
}
