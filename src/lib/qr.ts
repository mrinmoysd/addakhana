import QRCode from "qrcode";

function toPromoHint(promoUrl: string): string {
  return promoUrl.replace(/^https?:\/\//, "");
}

// Card spec:
// - 15cm × 15cm at 96dpi screen = 567 × 567px viewBox
// - At 300dpi for print: 1772 × 1772px (handled by sharp in the API route)
const CARD_SIZE = 567;
const CARD_RADIUS = 40;
const SAFFRON = "#C8441A";
const CHARCOAL = "#1C1208";
const WHITE = "#FFFFFF";

// QR white frame occupies centre of card
const QR_FRAME_X = 78;
const QR_FRAME_Y = 155;
const QR_FRAME_SIZE = CARD_SIZE - QR_FRAME_X * 2; // 411px
const QR_FRAME_RADIUS = 16;
const QR_PADDING = 20; // quiet zone inside white frame
const QR_SIZE = QR_FRAME_SIZE - QR_PADDING * 2; // 371px

/**
 * Returns the full branded QR card as an SVG string.
 * Layout (top → bottom):
 *   Logo wordmark + tagline
 *   QR code (white-framed, black modules on white, 4px quiet zone)
 *   "Scan for your discount!"
 *   URL hint
 */
export async function generateQRCardSVG(
  promoUrl: string
): Promise<string> {
  // Generate QR as a raw SVG path string (module list)
  const qrSvgString = await QRCode.toString(promoUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 0, // we control quiet zone via padding
    color: { dark: CHARCOAL, light: WHITE },
    width: QR_SIZE,
  });

  // Extract the inner elements from the generated SVG.
  // IMPORTANT: `qrcode`'s SVG relies on scaling from its own viewBox (commonly `0 0 25 25`)
  // into the requested `width/height`. Since we embed the inner elements into *our*
  // branded card SVG, we must re-apply that scaling.
  const innerMatch = qrSvgString.match(/<svg[^>]*>([\s\S]*)<\/svg>/);
  const qrInner = innerMatch ? innerMatch[1] : "";

  const viewBoxMatch = qrSvgString.match(/viewBox="([^"]+)"/);
  const viewBoxParts = viewBoxMatch?.[1]
    .split(/\s+/)
    .map((v) => parseFloat(v));
  const vbW = viewBoxParts?.[2] ?? 25;
  const vbH = viewBoxParts?.[3] ?? 25;
  const scaleX = vbW ? QR_SIZE / vbW : 1;
  const scaleY = vbH ? QR_SIZE / vbH : 1;

  // Position the QR inner elements within the white frame
  const qrOffsetX = QR_FRAME_X + QR_PADDING;
  const qrOffsetY = QR_FRAME_Y + QR_PADDING;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CARD_SIZE} ${CARD_SIZE}" width="${CARD_SIZE}" height="${CARD_SIZE}">
  <!-- Card background -->
  <rect width="${CARD_SIZE}" height="${CARD_SIZE}" rx="${CARD_RADIUS}" ry="${CARD_RADIUS}" fill="${SAFFRON}"/>

  <!-- Brand name -->
  <text
    x="${CARD_SIZE / 2}"
    y="72"
    text-anchor="middle"
    font-family="'Inter', 'Arial', sans-serif"
    font-weight="700"
    font-size="52"
    letter-spacing="4"
    fill="${WHITE}"
  >ADDAKHANA</text>

  <!-- Tagline -->
  <text
    x="${CARD_SIZE / 2}"
    y="110"
    text-anchor="middle"
    font-family="'Inter', 'Arial', sans-serif"
    font-weight="400"
    font-size="17"
    letter-spacing="1"
    fill="rgba(255,255,255,0.80)"
  >Street Food · Kalna, West Bengal</text>

  <!-- Divider line -->
  <line x1="140" y1="132" x2="${CARD_SIZE - 140}" y2="132" stroke="rgba(255,255,255,0.30)" stroke-width="1"/>

  <!-- White QR frame -->
  <rect
    x="${QR_FRAME_X}"
    y="${QR_FRAME_Y}"
    width="${QR_FRAME_SIZE}"
    height="${QR_FRAME_SIZE}"
    rx="${QR_FRAME_RADIUS}"
    ry="${QR_FRAME_RADIUS}"
    fill="${WHITE}"
  />

  <!-- QR code modules (translated into frame) -->
  <g transform="translate(${qrOffsetX}, ${qrOffsetY}) scale(${scaleX}, ${scaleY})">
    ${qrInner}
  </g>

  <!-- CTA text -->
  <text
    x="${CARD_SIZE / 2}"
    y="${QR_FRAME_Y + QR_FRAME_SIZE + 44}"
    text-anchor="middle"
    font-family="'Inter', 'Arial', sans-serif"
    font-weight="700"
    font-size="20"
    fill="${WHITE}"
  >Scan for your exclusive discount!</text>

  <!-- URL hint -->
  <text
    x="${CARD_SIZE / 2}"
    y="${QR_FRAME_Y + QR_FRAME_SIZE + 72}"
    text-anchor="middle"
    font-family="'Inter', 'Arial', sans-serif"
    font-weight="400"
    font-size="15"
    fill="rgba(255,255,255,0.75)"
  >${toPromoHint(promoUrl)}</text>
</svg>`;

  return svg;
}

/**
 * Converts the branded SVG card to a PNG buffer at 300 dpi.
 * 15cm × 15cm at 300dpi = 1772 × 1772 px.
 */
export async function generateQRCardPNG(promoUrl: string): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const svg = await generateQRCardSVG(promoUrl);
  const PRINT_PX = 1772; // 15cm at 300dpi

  return sharp(Buffer.from(svg))
    .resize(PRINT_PX, PRINT_PX)
    .png({ compressionLevel: 9 })
    .toBuffer();
}
