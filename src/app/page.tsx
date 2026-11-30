import { Archive } from "lucide-react";
import { ArchiveEntryCards } from "@/components/ui/ArchiveEntryCards";

export default function HomePage() {
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center overflow-hidden px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Subtle Twilight & Brass Chamber Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(207,161,90,0.12)_0%,rgba(125,41,67,0.06)_45%,transparent_72%)] blur-2xl"
      />

      <div className="relative z-10 w-full max-w-4xl space-y-7 rounded-2xl border border-gold/30 bg-parchment/92 p-5 shadow-[0_32px_80px_-28px_rgba(0,0,0,0.9)] backdrop-blur-md sm:p-10 lg:p-12">
        {/* Top Archival Ledger Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-gold/20 pb-4">
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] text-gold uppercase">
            <Archive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>The Lost &amp; Found Department · Main Hall</span>
          </div>

          <div className="inline-flex items-center gap-2 rounded-md border border-gold/25 bg-cream/80 px-2.5 py-1 text-[11px] font-medium text-brown-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            <span className="font-mono">Inspector Pipkin on Duty</span>
          </div>
        </div>

        {/* Hero Copy */}
        <header className="max-w-2xl space-y-3.5">
          <p className="text-xs font-medium tracking-[0.14em] text-brown-muted uppercase">
            Bureau of Misplaced Routes · Chamber 404
          </p>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-brown sm:text-5xl sm:leading-[1.12]">
            Something went missing. Inspector Pipkin is on the case.
          </h1>
          <p className="text-base leading-relaxed text-brown-muted sm:text-lg">
            Every missing page has a story. Step inside the archive and discover
            yours.
          </p>
        </header>

        {/* Interactive CTAs, Guided Intro & Mystery Cards */}
        <ArchiveEntryCards />
      </div>
    </main>
  );
}
