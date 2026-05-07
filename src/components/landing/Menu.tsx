const MENU_ITEMS = [
  {
    name: "Ghugni",
    description: "Yellow pea curry slow-cooked with tomato, ginger and a secret spice blend. A Kalna classic.",
    tag: "Bestseller",
    emoji: "🫘",
    bgColor: "bg-gold-light",
  },
  {
    name: "Aloo Chop",
    description: "Crispy spiced potato fritters — golden outside, fluffy inside. Perfect street food snack.",
    tag: "Snack",
    emoji: "🥔",
    bgColor: "bg-saffron-light",
  },
  {
    name: "Egg Roll",
    description: "Flaky paratha wrapped around egg, fresh onion, chilli sauce and chaat masala.",
    tag: "Quick Bite",
    emoji: "🌯",
    bgColor: "bg-forest-light",
  },
  {
    name: "Telebhaja Plate",
    description: "Assorted deep-fried snacks — beguni, peyaji, fuluri — with green chutney.",
    tag: "Sharing",
    emoji: "🍟",
    bgColor: "bg-gold-light",
  },
  {
    name: "Chai",
    description: "Strong, sweet milk tea brewed the traditional way. The adda essential.",
    tag: "Drink",
    emoji: "☕",
    bgColor: "bg-saffron-light",
  },
  {
    name: "Special Jhalmuri",
    description: "Puffed rice tossed with mustard oil, raw mango, onion, tomato and spices. Our signature.",
    tag: "Signature",
    emoji: "🌾",
    bgColor: "bg-forest-light",
  },
];

export default function Menu() {
  return (
    <section id="menu" className="bg-white py-16 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <p className="text-xs font-medium uppercase tracking-widest text-saffron mb-2">
            What we serve
          </p>
          <h2 className="text-3xl font-medium text-charcoal">Menu Highlights</h2>
          <p className="mt-3 text-mid text-sm max-w-md mx-auto">
            Fresh Bengali street food, cooked with care. Ask us about seasonal specials.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MENU_ITEMS.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-border overflow-hidden hover:shadow-md transition"
            >
              {/* Photo area — placeholder until client supplies images */}
              <div className={`${item.bgColor} h-36 flex items-center justify-center`}>
                <span className="text-6xl" role="img" aria-label={item.name}>
                  {item.emoji}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="font-medium text-charcoal text-sm">{item.name}</h3>
                  <span className="shrink-0 text-[10px] font-medium uppercase tracking-wide text-saffron bg-saffron-light px-2 py-0.5 rounded-full">
                    {item.tag}
                  </span>
                </div>
                <p className="text-xs text-mid leading-relaxed">{item.description}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-mid italic">
          Photos coming soon. Menu items and pricing subject to change — please ask at the truck.
        </p>
      </div>
    </section>
  );
}
