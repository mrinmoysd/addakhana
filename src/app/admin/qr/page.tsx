"use client";

import { useState, useEffect } from "react";

export default function QRPage() {
  const [svgContent, setSvgContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    // Load SVG preview (without attachment header) by fetching and inlining it
    fetch("/api/admin/qr?format=preview")
      .then((r) => {
        if (!r.ok) throw new Error("failed");
        return r.text();
      })
      .then(setSvgContent)
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-xl">
      <style jsx global>{`
        /* The injected SVG uses fixed width/height; make it fit the preview box. */
        .qr-preview svg {
          width: 100% !important;
          height: 100% !important;
          display: block;
        }
      `}</style>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-medium text-charcoal">QR Code</h1>
          <p className="text-sm text-mid mt-1">
            Branded card — 15 × 15 cm, print-ready at 300 dpi
          </p>
        </div>
      </div>

      {/* Preview card */}
      <div className="bg-white rounded-2xl border border-border p-6 mb-4">
        <p className="text-xs font-medium uppercase tracking-widest text-mid mb-4">Preview</p>
        <div className="flex justify-center">
          {loading && (
            <div className="w-72 h-72 flex items-center justify-center text-sm text-mid">
              Generating…
            </div>
          )}
          {error && (
            <div className="w-72 h-72 flex items-center justify-center text-sm text-saffron">
              Failed to load QR card.
            </div>
          )}
          {svgContent && !loading && (
            <div
              className="w-72 h-72 rounded-xl overflow-hidden shadow-md qr-preview"
              dangerouslySetInnerHTML={{ __html: svgContent }}
            />
          )}
        </div>
      </div>

      {/* Download buttons */}
      <div className="bg-white rounded-2xl border border-border p-6 space-y-4">
        <p className="text-xs font-medium uppercase tracking-widest text-mid">Download</p>

        <div className="flex flex-col gap-3">
          <a
            href="/api/admin/qr?format=svg"
            download="addakhana-qr-card.svg"
            className="flex items-center justify-between px-4 py-3 rounded-xl border border-border hover:border-saffron/40 hover:shadow-sm transition group"
          >
            <div>
              <p className="text-sm font-medium text-charcoal">SVG — Vector</p>
              <p className="text-xs text-mid mt-0.5">Scalable, ideal for digital use and print shops</p>
            </div>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="text-mid group-hover:text-saffron transition">
              <path d="M9 2v10M5 8l4 4 4-4M3 15h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>

          <a
            href="/api/admin/qr?format=png"
            download="addakhana-qr-card-300dpi.png"
            className="flex items-center justify-between px-4 py-3 rounded-xl border border-border hover:border-saffron/40 hover:shadow-sm transition group"
          >
            <div>
              <p className="text-sm font-medium text-charcoal">PNG — 300 dpi (1772 × 1772 px)</p>
              <p className="text-xs text-mid mt-0.5">Print-ready at 15 × 15 cm — truck window, packaging</p>
            </div>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" className="text-mid group-hover:text-saffron transition">
              <path d="M9 2v10M5 8l4 4 4-4M3 15h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        </div>
      </div>

      {/* Usage guide */}
      <div className="bg-white rounded-2xl border border-border p-6 mt-4">
        <p className="text-xs font-medium uppercase tracking-widest text-mid mb-3">Placement Guide</p>
        <ul className="space-y-2 text-sm text-mid">
          {[
            "Truck exterior window — stick or laminate the PNG",
            "Counter standee — print SVG at any size without quality loss",
            "Food packaging sticker — minimum 10 × 10 cm",
            "Pamphlets / flyers — include alongside promo details",
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2">
              <span className="text-saffron mt-0.5">•</span>
              {tip}
            </li>
          ))}
        </ul>
        <p className="text-xs text-mid mt-4 border-t border-border pt-3">
          QR code points to <span className="font-mono">addakhana.in/promo</span> — this URL is permanent and never changes between campaigns.
        </p>
      </div>
    </div>
  );
}
