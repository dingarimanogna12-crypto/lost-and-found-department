import { Compass, Sparkles } from "lucide-react";
import type { LostOfficeStageProps } from "@/types/lost-and-found";

/**
 * Architectural mount container reserved for the upcoming interactive 3D
 * Lost & Found office (React Three Fiber + Drei + Three.js).
 */
export function OfficeStageShell({
  stageLabel = "3D Lost & Found Office Stage — Ready for Scene Integration",
}: LostOfficeStageProps) {
  return (
    <section
      aria-label="Interactive 3D office stage placeholder"
      className="relative flex min-h-[260px] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-brown/15 bg-gradient-to-b from-gold-soft/55 via-parchment/70 to-cream p-6 text-center shadow-[0_20px_50px_-24px_rgba(92,64,51,0.3)] sm:min-h-[340px] sm:p-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full bg-gold/30 blur-3xl"
      />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-brown/15 bg-cream text-berry shadow-sm">
          <Compass className="h-7 w-7" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-berry/20 bg-cream/90 px-3 py-1 text-xs font-medium tracking-wide text-berry uppercase">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Stage Reserved
        </span>

        <h2 className="font-display text-xl font-semibold text-brown sm:text-2xl">
          Pipkin&apos;s Miniature Office
        </h2>

        <p className="text-sm leading-relaxed text-brown-muted sm:text-base">
          {stageLabel}
        </p>
      </div>
    </section>
  );
}
