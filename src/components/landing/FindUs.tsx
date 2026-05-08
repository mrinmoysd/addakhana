const ADDRESS = "State Highway 6, bundebaj, Kalna (Opposite Preyoshi Petrol Pump), West Bengal 713409";
const MAPS_EMBED_URL =
  "https://maps.google.com/maps?q=Purba,+near+JAL+COL,+SAHAPUR,+Kalna,+Guptipara,+West+Bengal+712512&output=embed";

const DIRECTIONS_URL =
  "https://maps.google.com/?q=Purba,+near+JAL+COL,+SAHAPUR,+Kalna,+Guptipara,+West+Bengal+712512";

const HOURS = [
  { days: "Monday – Friday", time: "12:00 PM – 9:00 PM" },
  { days: "Saturday", time: "11:00 AM – 10:00 PM" },
  { days: "Sunday", time: "11:00 AM – 10:00 PM" },
];

export default function FindUs() {
  return (
    <section id="find-us" className="bg-cream py-16 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-medium uppercase tracking-widest text-saffron mb-2">
            Come visit us
          </p>
          <h2 className="text-3xl font-medium text-charcoal">Find Us</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 items-start">
          {/* Map embed */}
          <div className="rounded-2xl overflow-hidden border border-border shadow-sm h-72 sm:h-96">
            <iframe
              src={MAPS_EMBED_URL}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Addakhana location on Google Maps"
            />
          </div>

          {/* Info cards */}
          <div className="space-y-4">
            {/* Address */}
            <div className="bg-white rounded-2xl border border-border p-5">
              <div className="flex items-start gap-3">
                <span className="text-saffron mt-0.5" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M9 1.5C6.515 1.5 4.5 3.515 4.5 6c0 3.375 4.5 10.5 4.5 10.5S13.5 9.375 13.5 6C13.5 3.515 11.485 1.5 9 1.5zm0 6.375A1.875 1.875 0 1 1 9 4.125a1.875 1.875 0 0 1 0 3.75z" fill="currentColor"/>
                  </svg>
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-mid mb-1">Address</p>
                  <p className="text-sm text-charcoal">{ADDRESS}</p>
                </div>
              </div>
            </div>

            {/* Hours */}
            <div className="bg-white rounded-2xl border border-border p-5">
              <div className="flex items-start gap-3">
                <span className="text-saffron mt-0.5" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle cx="9" cy="9" r="7.5" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M9 5.25V9l2.625 2.625" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                <div className="flex-1">
                  <p className="text-xs font-medium uppercase tracking-wide text-mid mb-2">Operating Hours</p>
                  <div className="space-y-1.5">
                    {HOURS.map(({ days, time }) => (
                      <div key={days} className="flex justify-between gap-4 text-sm">
                        <span className="text-mid">{days}</span>
                        <span className="text-charcoal font-medium whitespace-nowrap">{time}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-mid italic">Hours may vary on public holidays.</p>
                </div>
              </div>
            </div>

            {/* Directions CTA */}
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-forest text-white
                font-medium text-sm hover:opacity-90 transition"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d="M8 1l7 7-7 7M1 8h14" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Get Directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
