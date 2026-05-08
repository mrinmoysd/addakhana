import Logo from "@/components/Logo";

export default function Hero() {
  return (
    <section className="bg-saffron text-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-24 flex flex-col sm:flex-row items-center gap-10">
        {/* Text side */}
        <div className="flex-1 text-center sm:text-left">
          <div className="sm:hidden mb-6 flex justify-center">
            <Logo size={64} showWordmark={false} />
          </div>

          <p className="text-xs font-medium uppercase tracking-widest text-white/70 mb-3">
            Street Food Truck · Bundebaj Kalna, West Bengal
          </p>
          <h1 className="text-4xl sm:text-5xl font-medium leading-tight mb-4">
            Where food<br />meets <span className="text-gold">adda.</span>
          </h1>
          <p className="text-white/80 text-base sm:text-lg leading-relaxed max-w-md mb-8">
            Hot, fresh Bengali street food made with love — right at your doorstep.
            Come for the food, stay for the conversation.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center sm:justify-start">
            <a
              href="/promo"
              className="inline-block px-6 py-3.5 rounded-xl bg-white text-saffron font-medium text-sm
                hover:bg-gold-light transition text-center"
            >
              Scan QR · Claim your discount →
            </a>
            <a
              href="#find-us"
              className="inline-block px-6 py-3.5 rounded-xl border border-white/40 text-white font-medium text-sm
                hover:bg-white/10 transition text-center"
            >
              Find us
            </a>
          </div>
        </div>

        {/* QR side */}
        <div className="hidden sm:flex flex-col items-center gap-4">
          <Logo size={72} showWordmark={false} />
          <div className="bg-white rounded-2xl p-4 shadow-lg">
            {/* QR placeholder — actual branded QR generated in Phase 7 */}
            <div className="w-36 h-36 bg-charcoal rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 100 100" width="120" height="120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="QR code">
                {/* Finder patterns */}
                <rect x="5" y="5" width="30" height="30" rx="4" fill="white"/>
                <rect x="9" y="9" width="22" height="22" rx="2" fill="#1C1208"/>
                <rect x="13" y="13" width="14" height="14" rx="1" fill="white"/>
                <rect x="65" y="5" width="30" height="30" rx="4" fill="white"/>
                <rect x="69" y="9" width="22" height="22" rx="2" fill="#1C1208"/>
                <rect x="73" y="13" width="14" height="14" rx="1" fill="white"/>
                <rect x="5" y="65" width="30" height="30" rx="4" fill="white"/>
                <rect x="9" y="69" width="22" height="22" rx="2" fill="#1C1208"/>
                <rect x="13" y="73" width="14" height="14" rx="1" fill="white"/>
                {/* Data modules (simplified) */}
                {[40,45,50,55,60].map(x => [40,45,50,55,60].map(y => (
                  (x + y) % 10 < 5 ? <rect key={`${x}-${y}`} x={x} y={y} width="4" height="4" fill="white" /> : null
                )))}
              </svg>
            </div>
            <p className="text-xs text-mid text-center mt-2">addakhana.in/promo</p>
          </div>
          <p className="text-white/70 text-xs text-center">
            Scan to claim<br />your discount
          </p>
        </div>
      </div>
    </section>
  );
}
