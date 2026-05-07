export default function About() {
  return (
    <section id="about" className="bg-cream py-16 sm:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="grid sm:grid-cols-2 gap-10 items-center">
          {/* Story */}
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-saffron mb-3">
              Our Story
            </p>
            <h2 className="text-3xl font-medium text-charcoal mb-5">
              Food is better with adda.
            </h2>
            <div className="space-y-4 text-mid text-sm leading-relaxed">
              <p>
                In Bengali, <span className="font-medium text-charcoal">adda</span> is more than a word — it&apos;s the
                art of gathering, of lingering over chai, of conversations that stretch
                long past sunset. It&apos;s the soul of our culture.
              </p>
              <p>
                Addakhana was born from that spirit. We set up our truck on State
                Highway 6 in Kalna to bring the warmth of a home kitchen right to
                the roadside — hot food, honest flavours, and a place to slow down.
              </p>
              <p>
                Everything we make is cooked fresh, seasoned with care, and served
                with the kind of hospitality you&apos;d find in a neighbour&apos;s home.
                Because that&apos;s exactly what we&apos;re trying to be — your neighbourhood
                food stop.
              </p>
            </div>
          </div>

          {/* Values grid */}
          <div className="grid grid-cols-2 gap-4">
            {[
              { icon: "🔥", title: "Hot & Fresh", desc: "Every dish cooked to order — never reheated." },
              { icon: "🫙", title: "Honest Flavours", desc: "Real spices, real ingredients, real Bengali cooking." },
              { icon: "🤝", title: "Community First", desc: "We know our regulars by name. You become one too." },
              { icon: "💛", title: "With Love", desc: "Made like we'd cook it for our own family." },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="bg-white rounded-2xl border border-border p-5">
                <span className="text-2xl block mb-2">{icon}</span>
                <h3 className="text-sm font-medium text-charcoal mb-1">{title}</h3>
                <p className="text-xs text-mid leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
