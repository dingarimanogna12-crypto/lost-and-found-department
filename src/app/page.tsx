import Link from "next/link";
import { Archive, ArrowRight, Compass } from "lucide-react";

const SAMPLE_MISSING_PATHS = [
  { href: "/dreams", label: "/dreams" },
  { href: "/music", label: "/music" },
  { href: "/stories/midnight-garden", label: "/stories/midnight-garden" },
  { href: "/hoem", label: "/hoem (typo recovery)" },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl space-y-7 rounded-xl border border-gold/30 bg-parchment/90 p-6 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.8)] sm:p-11">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gold/20 pb-4">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-gold uppercase">
            <Archive className="h-4 w-4" aria-hidden="true" />
            <span>Bureau Front Desk · Main Hall</span>
          </div>

          <span className="font-mono text-xs text-brown-muted">
            Inspector Pipkin on Duty
          </span>
        </div>

        <div className="space-y-3.5">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-brown sm:text-5xl">
            The Lost &amp; Found Department
          </h1>
          <p className="text-base leading-relaxed text-brown-muted sm:text-lg">
            Whenever a visitor requests a nonexistent URL, Next.js issues a
            genuine HTTP 404 and opens our interactive 3D walnut archive—where
            Inspector Pipkin investigates your missing route, generates a
            custom parcel, and helps track down real destinations.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Link
            href="/missing-parcel"
            prefetch={false}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gold/45 bg-berry px-6 py-3 text-base font-medium text-brown shadow-sm transition-colors hover:bg-berry-hover active:scale-[0.98]"
          >
            <Compass className="h-4 w-4 text-gold" aria-hidden="true" />
            <span>Enter the 404 Archive</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="border-t border-gold/20 pt-5">
          <p className="text-[11px] font-medium tracking-[0.14em] text-gold uppercase">
            Inspect a sample misplaced route
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SAMPLE_MISSING_PATHS.map((sample) => (
              <Link
                key={sample.href}
                href={sample.href}
                prefetch={false}
                className="inline-flex items-center rounded-lg border border-gold/25 bg-cream/85 px-3.5 py-1.5 font-mono text-xs text-brown transition-colors hover:border-gold hover:bg-berry/35 active:scale-[0.98]"
              >
                {sample.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
