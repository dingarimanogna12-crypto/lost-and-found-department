import Link from "next/link";
import { Archive, ArrowRight, Compass, Sparkles } from "lucide-react";

const SAMPLE_MISSING_PATHS = [
  { href: "/dreams", label: "/dreams" },
  { href: "/music", label: "/music" },
  { href: "/stories/midnight-garden", label: "/stories/midnight-garden" },
  { href: "/hoem", label: "/hoem (typo recovery)" },
];

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <div className="w-full max-w-3xl space-y-7 rounded-3xl border-2 border-brown/15 bg-parchment/60 p-6 shadow-[0_24px_60px_-28px_rgba(92,64,51,0.28)] sm:p-11">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-berry/25 bg-cream px-3.5 py-1.5 text-sm font-medium text-berry shadow-xs">
            <Archive className="h-4 w-4" aria-hidden="true" />
            <span>Bureau Front Desk</span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-sage/70 bg-sage-soft px-3 py-1 text-xs font-medium text-brown">
            <Sparkles className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            <span>Pipkin on Duty</span>
          </div>
        </div>

        <div className="space-y-3.5">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-brown sm:text-5xl">
            The Lost &amp; Found Department
          </h1>
          <p className="text-base leading-relaxed text-brown-muted sm:text-lg">
            Welcome to the Main Hall. Whenever a visitor opens a missing URL,
            Next.js routes them to our interactive 3D storybook post office
            where Pipkin generates a custom parcel from the lost address and
            helps recover real destinations.
          </p>
        </div>

        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <Link
            href="/missing-parcel"
            prefetch={false}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-berry px-6 py-3 text-base font-medium text-cream shadow-sm transition-all hover:bg-berry-hover active:scale-[0.98]"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Enter the 404 Office</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="border-t border-brown/12 pt-5">
          <p className="text-xs font-medium tracking-wide text-brown-muted uppercase">
            Try opening a missing parcel route
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {SAMPLE_MISSING_PATHS.map((sample) => (
              <Link
                key={sample.href}
                href={sample.href}
                prefetch={false}
                className="inline-flex items-center rounded-full border border-brown/15 bg-cream px-3.5 py-1.5 font-mono text-xs text-brown transition-all hover:border-berry/40 hover:bg-gold-soft/50 hover:text-berry active:scale-[0.98]"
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
