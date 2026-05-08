import QRCode from "qrcode";
import { readFileSync } from "fs";
import path from "path";

function toPromoHint(promoUrl: string): string {
  return promoUrl.replace(/^https?:\/\//, "");
}

// ─── Card geometry ────────────────────────────────────────────────────────────
// 15 cm × 15 cm; 567 × 567 px at 96 dpi screen resolution.
// Print PNG is scaled up to 1772 × 1772 px (300 dpi) by Sharp.

const CARD_SIZE   = 567;
const CARD_RADIUS = 40;

// Palette
const SAFFRON = "#C8441A";
const CHARCOAL = "#1C1208";
const WHITE    = "#FFFFFF";

// ── Header text positions ──────────────────────────────────────────────────
const BRAND_Y   = 65;   // baseline of "ADDAKHANA"
const TAGLINE_Y = 100;  // baseline of tagline
const DIVIDER_Y = 120;  // horizontal rule

// ── QR frame (white rounded rect containing the code) ─────────────────────
// Leaves ~90 px below the frame for CTA + URL text with comfortable margins.
const QR_FRAME_X      = 78;
const QR_FRAME_Y      = 136;
const QR_FRAME_SIZE   = CARD_SIZE - QR_FRAME_X * 2;  // 411 px wide…
const QR_FRAME_HEIGHT = 336;                           // …but only 336 px tall
const QR_FRAME_RADIUS = 16;
const QR_PADDING      = 20;   // quiet-zone inset inside white frame
const QR_SIZE         = QR_FRAME_HEIGHT - QR_PADDING * 2; // 296 px

// QR frame bottom edge
const QR_BOTTOM = QR_FRAME_Y + QR_FRAME_HEIGHT; // 472

// ── Bottom text ────────────────────────────────────────────────────────────
const CTA_Y  = QR_BOTTOM + 38;  // 510  "Scan for your exclusive discount!"
const HINT_Y = CTA_Y + 28;      // 538  URL hint

// ─── Font embedding ───────────────────────────────────────────────────────────
// TTF data-URIs are supported by librsvg (used by Sharp on Vercel).
// WOFF2 is NOT decoded by librsvg — using TTF here fixes PNG rendering.
// WOFF2 files are kept in public/fonts/ as well (used nowhere server-side,
// but available for future browser-direct serving if needed).
let _fontCSS: string | null = null;

function getFontCSS(): string {
  if (_fontCSS) return _fontCSS;

  const fontsDir = path.join(process.cwd(), "public", "fonts");
  const boldB64    = readFileSync(path.join(fontsDir, "inter-bold.ttf")).toString("base64");
  const regularB64 = readFileSync(path.join(fontsDir, "inter-regular.ttf")).toString("base64");

  _fontCSS = `
    @font-face {
      font-family: 'Inter';
      font-weight: 700;
      font-style: normal;
      src: url('data:font/truetype;base64,${boldB64}') format('truetype');
    }
    @font-face {
      font-family: 'Inter';
      font-weight: 400;
      font-style: normal;
      src: url('data:font/truetype;base64,${regularB64}') format('truetype');
    }
  `;

  return _fontCSS;
}

/**
 * Returns the full branded QR card as a self-contained SVG string.
 *
 * Both Inter weights are embedded as base64 TTF data-URIs so the card
 * renders correctly in any environment:
 *   • Browser (SVG preview + download)
 *   • Sharp / librsvg  (PNG export at 300 dpi)
 *   • Print shops      (no external font dependency)
 *
 * Layout (top → bottom inside 567 × 567 px card):
 *   Brand wordmark   y ≈ 65
 *   Tagline          y ≈ 100
 *   Divider line     y ≈ 120
 *   QR frame         136 → 472  (336 px tall, full width minus 78 px margins)
 *   CTA text         y ≈ 510
 *   URL hint         y ≈ 538
 *   Bottom margin    ~29 px
 */
export async function generateQRCardSVG(promoUrl: string): Promise<string> {
  // ── Generate QR modules as SVG ─────────────────────────────────────────
  const qrSvgString = await QRCode.toString(promoUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 0,
    color: { dark: CHARCOAL, light: WHITE },
    width: QR_SIZE,
  });

  // Extract inner <g> / <rect> elements from the generated <svg>
  const innerMatch  = qrSvgString.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  const qrInner     = innerMatch ? innerMatch[1] : "";

  // Re-apply qrcode's internal viewBox scaling to our target size
  const vbMatch  = qrSvgString.match(/viewBox="([^"]+)"/);
  const vbParts  = vbMatch?.[1].split(/\s+/).map(Number);
  const vbW      = vbParts?.[2] ?? 25;
  const vbH      = vbParts?.[3] ?? 25;
  const scaleX   = vbW ? QR_SIZE / vbW : 1;
  const scaleY   = vbH ? QR_SIZE / vbH : 1;

  // QR code offset: centre horizontally inside the frame
  const qrOffsetX = QR_FRAME_X + QR_PADDING;
  const qrOffsetY = QR_FRAME_Y + QR_PADDING;

  const fontCSS = getFontCSS();

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 ${CARD_SIZE} ${CARD_SIZE}"
     width="${CARD_SIZE}" height="${CARD_SIZE}">

  <defs>
    <style>${fontCSS}</style>
  </defs>

  <!-- Card background -->
  <rect width="${CARD_SIZE}" height="${CARD_SIZE}"
        rx="${CARD_RADIUS}" ry="${CARD_RADIUS}" fill="${SAFFRON}"/>

  <!-- Brand wordmark -->
  <text x="${CARD_SIZE / 2}" y="${BRAND_Y}"
        text-anchor="middle"
        font-family="Inter, Arial, sans-serif"
        font-weight="700" font-size="48" letter-spacing="5"
        fill="${WHITE}">ADDAKHANA</text>

  <!-- Tagline -->
  <text x="${CARD_SIZE / 2}" y="${TAGLINE_Y}"
        text-anchor="middle"
        font-family="Inter, Arial, sans-serif"
        font-weight="400" font-size="16" letter-spacing="1"
        fill="rgba(255,255,255,0.80)">Street Food · Bundebaj Kalna, West Bengal</text>

  <!-- Divider -->
  <line x1="140" y1="${DIVIDER_Y}" x2="${CARD_SIZE - 140}" y2="${DIVIDER_Y}"
        stroke="rgba(255,255,255,0.30)" stroke-width="1"/>

  <!-- White QR frame -->
  <rect x="${QR_FRAME_X}" y="${QR_FRAME_Y}"
        width="${QR_FRAME_SIZE}" height="${QR_FRAME_HEIGHT}"
        rx="${QR_FRAME_RADIUS}" ry="${QR_FRAME_RADIUS}"
        fill="${WHITE}"/>

  <!-- QR code modules -->
  <g transform="translate(${qrOffsetX}, ${qrOffsetY}) scale(${scaleX}, ${scaleY})">
    ${qrInner}
  </g>

  <!-- CTA -->
  <text x="${CARD_SIZE / 2}" y="${CTA_Y}"
        text-anchor="middle"
        font-family="Inter, Arial, sans-serif"
        font-weight="700" font-size="19"
        fill="${WHITE}">Scan for your exclusive discount!</text>

  <!-- URL hint -->
  <text x="${CARD_SIZE / 2}" y="${HINT_Y}"
        text-anchor="middle"
        font-family="Inter, Arial, sans-serif"
        font-weight="400" font-size="14"
        fill="rgba(255,255,255,0.75)">${toPromoHint(promoUrl)}</text>

</svg>`;
}

/**
 * Converts the branded SVG card to a PNG buffer at 300 dpi.
 * 15 cm × 15 cm @ 300 dpi = 1772 × 1772 px.
 */
export async function generateQRCardPNG(promoUrl: string): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const svg = await generateQRCardSVG(promoUrl);
  const PRINT_PX = 1772; // 15 cm at 300 dpi

  return sharp(Buffer.from(svg))
    .resize(PRINT_PX, PRINT_PX)
    .png({ compressionLevel: 9 })
    .toBuffer();
}
