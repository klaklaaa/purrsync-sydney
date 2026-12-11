import Link from "next/link";

const PILLARS = [
  {
    title: "Every corner of Sydney, one cup of tea",
    desc: "We gather adoptable cats from RSPCA NSW, Cat Protection Society of NSW, Animal Welfare League NSW, local council shelters, PetRescue, and carefully screened community rehomes—all in one place.",
  },
  {
    title: "Freshness you can trust",
    desc: "Nobody likes falling in love with a cat who went home three weeks ago. Every listing shows when it was last verified, and clicking Apply sends you straight to the shelter or carer's official page—no middlemen, no extra fees, and zero disruption to how rescues screen their adopters.",
  },
  {
    title: "Vibe-matched, not just breed-filtered",
    desc: "Whether you're after a velcro shadow who supervises your morning coffee or an independent loaf who respects your personal space, our 45-second Matchmaker Quiz pairs your household rhythm with cats who actually suit it.",
  },
  {
    title: "Safety first for community rehomes",
    desc: "Private rehoming listings are strictly capped at $400 AUD, screened to exclude commercial breeders, and checked for NSW microchip and vet-work details so every cat lands on their feet.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 bg-cream/95 backdrop-blur-md border-b border-almond">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 group focus:outline-none text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-surface border border-almond flex items-center justify-center text-espresso group-hover:border-terracotta transition-colors">
              <svg
                className="w-5 h-5"
                viewBox="0 0 28 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M6 12.5L7.2 5.5L11.8 9.2C13.2 8.9 14.8 8.9 16.2 9.2L20.8 5.5L22 12.5C22.6 14.2 22.8 16.2 22.2 18C21.1 21.1 17.8 22.5 14 22.5C10.2 22.5 6.9 21.1 5.8 18C5.2 16.2 5.4 14.2 6 12.5Z" />
                <path d="M12.8 16.3L14 17.3L15.2 16.3" />
                <path d="M3.5 15.5H7.2M3.8 18.2H7.5M24.5 15.5H20.8M24.2 18.2H20.5" />
              </svg>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-xl sm:text-2xl font-medium tracking-tight text-espresso">
                PurrSync
              </span>
              <span className="hidden sm:inline-block text-[11px] font-medium uppercase tracking-widest text-slatewarm bg-sand px-2 py-0.5 rounded-full">
                Sydney
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs sm:text-sm font-medium text-slatewarm hover:text-espresso px-3 py-1.5 rounded-full hover:bg-sand transition-colors"
            >
              &larr; Browse Sydney Cats
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 space-y-12">
        {/* Hero */}
        <section className="space-y-4">
          <span className="inline-block text-[11px] font-semibold uppercase tracking-widest text-terracotta bg-terracotta-light px-3 py-1 rounded-full">
            About PurrSync Sydney
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-espresso leading-tight">
            Adopted, not overwhelmed.
          </h1>
          <p className="text-base sm:text-lg text-slatewarm leading-relaxed max-w-2xl">
            {
              "Looking for a feline roommate in Sydney shouldn't feel like managing twelve open browser tabs at 11 pm. Between major shelters, local council pounds, foster networks, and community rehoming boards, wonderful cats across Greater Sydney are scattered across corners of the internet that rarely talk to each other. We built PurrSync Sydney to bring them into one calm, sunlit room."
            }
          </p>
        </section>

        {/* Personal Story */}
        <section className="bg-surface border border-almond rounded-3xl p-6 sm:p-9 space-y-4">
          <h2 className="font-serif text-2xl font-medium text-espresso">
            {"How it all started (and why it's personal)"}
          </h2>
          <div className="space-y-4 text-sm sm:text-base text-slatewarm leading-relaxed">
            <p>
              {
                "I've always been a cat person. My journey started with a golden tabby American Shorthair named Bullet. During the pandemic, we welcomed a Siamese snuggle big boi and named him Ringo (yes, after the Beatle). Life brought big challenges—Bullet passed away from old age, and I had to migrate to Sydney, leaving Ringo behind (who barely knows me now because my mum spoiled him so much and is officially his dedicated human servant)."
              }
            </p>
            <p>
              {
                "In my free time—whenever I feel like I need a new overlord to look after—I'd casually browse adoptable cats and find myself jumping between tabs, filtering by cats only, filtering by location, and spending hours reading every single cat's bio. That got me thinking: what if all the cats within reach were in one place? What if that gave these little snuggle bugs a faster, better chance of getting adopted? And what if we could match these kings and queens to their new servants just by asking a few simple questions?"
              }
            </p>
            <p>
              {
                "These cats have already been through a lot. Making it easier for the right humans to find them—and for the right cats to land in a home that truly fits—helps both sides."
              }
            </p>
          </div>
        </section>

        {/* Four Pillars */}
        <section className="space-y-5">
          <h2 className="font-serif text-2xl font-medium text-espresso">
            How we do things differently
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="bg-surface border border-almond rounded-2xl p-5 space-y-2"
              >
                <h3 className="font-serif text-lg font-medium text-espresso">
                  {pillar.title}
                </h3>
                <p className="text-xs sm:text-sm text-slatewarm leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing Note & Disclaimer */}
        <section className="bg-amberwarm-light/80 border border-amberwarm-border rounded-3xl p-6 sm:p-8">
          <p className="text-sm text-espresso leading-relaxed">
            {
              "A quiet note for rescue teams & adopters: PurrSync Sydney is a non-commercial discovery layer built to send well-matched, ready-to-adopt Sydneysiders straight to your existing application forms. Details are gathered automatically from shelter sources and can sometimes have errors, so please double-check everything on the official shelter listing. Want your shelter or council pound featured, or need a listing updated? Reach out anytime."
            }
          </p>
          <div className="mt-5">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-full transition-colors"
            >
              Browse Greater Sydney Cats &rarr;
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-almond bg-surface/60 py-8 px-4 sm:px-6 lg:px-8 text-xs text-slatewarm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-serif text-sm font-medium text-espresso">
              PurrSync Sydney
            </span>{" "}
            · Unified cat adoption discovery for Greater Sydney.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/"
              className="hover:text-espresso underline-offset-4 hover:underline"
            >
              Directory
            </Link>
            <span>·</span>
            <span>Direct shelter attribution</span>
            <span>·</span>
            <span>Community rehomes capped at &le;$400 AUD</span>
          </div>
        </div>
      </footer>
    </>
  );
}
