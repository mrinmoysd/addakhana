import Logo from "@/components/Logo";

export default function CampaignClosedPage() {
  return (
    <main className="min-h-screen bg-cream flex flex-col items-center justify-start px-4 py-10">
      <div className="w-full max-w-md mb-8">
        <a href="/" aria-label="Back to Addakhana home">
          <Logo size={40} />
        </a>
      </div>

      <div className="w-full max-w-md bg-white rounded-2xl shadow-md border border-border px-6 py-10 text-center">
        {/* Icon */}
        <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-saffron-light flex items-center justify-center">
          <svg width="30" height="30" viewBox="0 0 30 30" fill="none" aria-hidden="true">
            <path d="M15 10V15" stroke="#C8441A" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="15" cy="20" r="1.5" fill="#C8441A" />
            <circle cx="15" cy="15" r="12" stroke="#C8441A" strokeWidth="2" />
          </svg>
        </div>

        <h1 className="text-xl font-medium text-charcoal mb-2">
          This offer has closed
        </h1>
        <p className="text-mid text-sm leading-relaxed mb-6">
          All 500 discount slots for this campaign have been claimed. Thank you
          for your interest in Addakhana! Follow us to hear about future offers.
        </p>

        <a
          href="/"
          className="inline-block w-full py-3.5 rounded-xl bg-saffron text-white font-medium text-sm
            hover:bg-saffron-dark transition text-center"
        >
          Visit Addakhana
        </a>
      </div>
    </main>
  );
}
