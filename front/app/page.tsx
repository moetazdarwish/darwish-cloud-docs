import Link from "next/link";

export default function HomePage() {
  return (
    <section className="landing-shell flex items-center px-6 py-16 md:px-10">
      <div className="landing-orb landing-orb-a" aria-hidden />
      <div className="landing-orb landing-orb-b" aria-hidden />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="max-w-2xl">
          <h1 className="reveal font-display text-4xl leading-[1.05] tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-6xl">
            Darwish Cloud Docs
          </h1>

          <p className="reveal reveal-delay-1 mt-5 max-w-xl text-lg font-medium leading-snug text-[var(--color-moss)] sm:text-xl">
            Ajaia LLC — AI-Native Full Stack Developer Assignment
          </p>

          <p className="reveal reveal-delay-2 mt-4 max-w-xl text-base leading-relaxed text-[var(--color-ink)]/70">
            Auth, rich editing, file import, and document sharing — built with
            Next.js and Django.
          </p>

          <p className="reveal reveal-delay-3 mt-5 text-base text-[var(--color-ink)]/80">
            Developed by{" "}
            <span className="font-display text-xl font-semibold text-[var(--color-accent)]">
              Moetaz Darwish
            </span>
          </p>

          <div className="reveal reveal-delay-4 mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="btn border-none bg-[var(--color-moss)] px-6 text-white hover:bg-[var(--color-ink)]"
            >
              Get Started
            </Link>
            <Link
              href="/login"
              className="btn border-[var(--color-ink)]/20 bg-transparent px-6 text-[var(--color-ink)] hover:bg-white/60"
            >
              Login
            </Link>
          </div>
        </div>

        <div
          className="reveal reveal-delay-2 relative mx-auto hidden h-[22rem] w-full max-w-md lg:block"
          aria-hidden
        >
          <div className="absolute inset-0 rotate-[-4deg] rounded-[2rem] bg-[var(--color-mist)]/80" />
          <div className="absolute inset-4 rotate-[3deg] rounded-[1.6rem] bg-white/90 shadow-sm">
            <div className="border-b border-[var(--color-ink)]/8 px-6 py-4">
              <div className="h-3 w-28 rounded-full bg-[var(--color-moss)]/30" />
            </div>
            <div className="space-y-3 px-6 py-6">
              <div className="h-3 w-[80%] rounded-full bg-[var(--color-ink)]/10" />
              <div className="h-3 w-full rounded-full bg-[var(--color-ink)]/10" />
              <div className="h-3 w-[60%] rounded-full bg-[var(--color-ink)]/10" />
              <div className="mt-8 h-28 rounded-2xl bg-gradient-to-br from-[var(--color-moss)]/20 to-[var(--color-accent)]/15" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
