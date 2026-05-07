import Logo from "@/components/Logo";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur border-b border-border">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Logo size={36} />
        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-mid">
          <a href="#about" className="hover:text-charcoal transition">About</a>
          <a href="#menu" className="hover:text-charcoal transition">Menu</a>
          <a href="#find-us" className="hover:text-charcoal transition">Find Us</a>
          <a href="#reviews" className="hover:text-charcoal transition">Reviews</a>
          <a
            href="/promo"
            className="px-4 py-2 rounded-lg bg-saffron text-white hover:bg-saffron-dark transition text-sm"
          >
            Claim Discount
          </a>
        </nav>
        {/* Mobile CTA */}
        <a
          href="/promo"
          className="sm:hidden px-3 py-2 rounded-lg bg-saffron text-white text-xs font-medium hover:bg-saffron-dark transition"
        >
          Get Discount
        </a>
      </div>
    </header>
  );
}
