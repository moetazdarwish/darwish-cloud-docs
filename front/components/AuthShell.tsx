import type { ReactNode } from "react";
import Link from "next/link";

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
};

export default function AuthShell({ title, subtitle, children }: Props) {
  return (
    <section className="landing-shell flex items-center justify-center px-4 py-10 md:px-8">
      <div className="landing-orb landing-orb-a" aria-hidden />
      <div className="landing-orb landing-orb-b" aria-hidden />

      <div className="reveal relative w-full max-w-md">
        <div className="mb-6 text-center">
          <Link
            href="/"
            className="font-display text-2xl font-semibold tracking-tight text-[var(--color-ink)] transition hover:text-[var(--color-moss)]"
          >
            Darwish Cloud Docs
          </Link>
          <h1 className="font-display mt-4 text-3xl tracking-tight text-[var(--color-ink)] sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[var(--color-ink)]/65 sm:text-base">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-[var(--color-ink)]/8 bg-white/85 p-6 shadow-sm backdrop-blur-sm sm:p-8">
          {children}
        </div>
      </div>
    </section>
  );
}
