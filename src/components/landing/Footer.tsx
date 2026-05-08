import Logo from "@/components/Logo";

const DIRECTIONS_URL =
  "https://maps.google.com/?q=Purba,+near+JAL+COL,+SAHAPUR,+Kalna,+Guptipara,+West+Bengal+712512";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-charcoal text-white/70 text-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid sm:grid-cols-3 gap-8 mb-10">
          {/* Brand */}
          <div>
            <Logo size={36} className="mb-4 [&_span]:text-white" />
            <p className="text-sm leading-relaxed text-white/60 max-w-xs">
              Your neighbourhood street food stop in Kalna, West Bengal. Hot food, honest flavours.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-white/40 mb-3">Quick Links</p>
            <nav className="flex flex-col gap-2">
              {[
                { label: "About Us", href: "#about" },
                { label: "Menu", href: "#menu" },
                { label: "Find Us", href: "#find-us" },
                { label: "Reviews", href: "#reviews" },
                { label: "Claim Discount", href: "/promo" },
              ].map(({ label, href }) => (
                <a key={label} href={href} className="hover:text-white transition">
                  {label}
                </a>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-white/40 mb-3">Visit Us</p>
            <address className="not-italic space-y-2 text-white/60">
              <p>State Highway 6, Bundebaj<br />Kalna, West Bengal 713409</p>
              <p className="mt-3">
                <span className="text-xs font-medium uppercase tracking-wide text-white/40 block mb-1">Hours</span>
                Mon–Fri: 12pm – 9pm<br />
                Sat–Sun: 11am – 10pm
              </p>
            </address>
            <a
              href={DIRECTIONS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 text-xs text-saffron hover:text-gold transition underline"
            >
              Get directions →
            </a>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-white/40">
            © {year} Addakhana Food Truck. All rights reserved.
          </p>
          <p id="privacy" className="text-xs text-white/40 text-center sm:text-right max-w-sm">
            We collect only your name, mobile, and optional email for this promotion.
            Your data is not shared with third parties and is used solely to manage this campaign.
            Governed by the Indian IT Act 2000.
          </p>
        </div>
      </div>
    </footer>
  );
}
