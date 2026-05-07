const GOOGLE_REVIEW_URL =
  "https://maps.google.com/?q=Addakhana+Food+Truck+Kalna#reviews";

const REVIEWS = [
  {
    name: "Priya M.",
    location: "Kalna",
    rating: 5,
    text: "The ghugni here is absolutely unreal — reminds me of what my dida used to make. And the chai! I come here every Tuesday without fail.",
  },
  {
    name: "Sanjay D.",
    location: "Burdwan",
    rating: 5,
    text: "Best aloo chop on the highway, hands down. The owner is so friendly and the food is always piping hot. Highly recommend the jhalmuri too!",
  },
  {
    name: "Ananya R.",
    location: "Kalna",
    rating: 5,
    text: "Finally a food truck that gets Bengali street food right. Fresh, affordable, and full of flavour. The egg roll is a must-try.",
  },
  {
    name: "Rahul B.",
    location: "Hooghly",
    rating: 4,
    text: "Stumbled across this truck on a road trip and it was the highlight of the journey. Telebhaja plate was perfect for sharing. Will be back!",
  },
];

function StarRating({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="14"
          height="14"
          viewBox="0 0 14 14"
          fill={i < count ? "#E8A020" : "#E8DDD4"}
          aria-hidden="true"
        >
          <path d="M7 1l1.545 3.13 3.455.502-2.5 2.437.59 3.44L7 8.885l-3.09 1.624.59-3.44L2 4.632l3.455-.502L7 1z" />
        </svg>
      ))}
    </div>
  );
}

export default function Reviews() {
  return (
    <section id="reviews" className="bg-white py-16 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-medium uppercase tracking-widest text-saffron mb-2">
            What our customers say
          </p>
          <h2 className="text-3xl font-medium text-charcoal">Reviews</h2>
        </div>

        {/* Testimonial grid */}
        <div className="grid sm:grid-cols-2 gap-5 mb-10">
          {REVIEWS.map((r) => (
            <div
              key={r.name}
              className="bg-cream rounded-2xl border border-border p-5 flex flex-col gap-3"
            >
              <StarRating count={r.rating} />
              <p className="text-sm text-charcoal leading-relaxed flex-1">
                &ldquo;{r.text}&rdquo;
              </p>
              <div>
                <p className="text-xs font-medium text-charcoal">{r.name}</p>
                <p className="text-xs text-mid">{r.location}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Google Review CTA */}
        <div className="flex flex-col items-center gap-3 bg-forest-light rounded-2xl border border-forest/20 px-6 py-8 text-center">
          <p className="font-medium text-charcoal">Love our food?</p>
          <p className="text-sm text-mid max-w-sm">
            Your review helps other food lovers find Addakhana. It only takes a minute!
          </p>
          <a
            href={GOOGLE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-forest text-white font-medium text-sm
              hover:opacity-90 transition"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M14 8.18c0-.42-.04-.84-.1-1.25H8v2.37h3.37a2.88 2.88 0 0 1-1.25 1.89v1.57h2.02C13.45 11.75 14 10.1 14 8.18z" fill="white"/>
              <path d="M8 14c1.69 0 3.11-.56 4.14-1.52l-2.02-1.57c-.56.38-1.28.6-2.12.6-1.63 0-3.01-1.1-3.5-2.58H2.42v1.62A6 6 0 0 0 8 14z" fill="white" opacity=".8"/>
              <path d="M4.5 9.01A3.6 3.6 0 0 1 4.31 8c0-.35.06-.69.19-1.01V5.37H2.42A6 6 0 0 0 2 8c0 .97.23 1.88.42 2.63l2.08-1.62z" fill="white" opacity=".6"/>
              <path d="M8 4.42c.92 0 1.74.32 2.39.94l1.79-1.79A5.97 5.97 0 0 0 8 2a6 6 0 0 0-5.58 3.37l2.08 1.62C4.99 5.52 6.37 4.42 8 4.42z" fill="white" opacity=".9"/>
            </svg>
            Leave us a Google Review
          </a>
        </div>
      </div>
    </section>
  );
}
