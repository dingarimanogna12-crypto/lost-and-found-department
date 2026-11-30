"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  Eye,
  FileSearch,
  KeyRound,
  Shuffle,
  Sparkles,
} from "lucide-react";

interface SampleMysteryCase {
  href: string;
  caseCode: string;
  tag: string;
  title: string;
  description: string;
  cluePreview: string;
}

const SAMPLE_MYSTERY_CASES: SampleMysteryCase[] = [
  {
    href: "/dreams",
    caseCode: "CASE #404-DRM",
    tag: "Nocturne Parcel",
    title: "Moonlight Dream Box",
    description:
      "A plum-velvet keepsake left humming beside the midnight chute. Reveal cipher ink beneath the banker's lamp to clear it.",
    cluePreview: "Dreams · Velvet Box",
  },
  {
    href: "/music",
    caseCode: "CASE #404-MSC",
    tag: "Acoustic Curio",
    title: "Harmonic Melody Tin",
    description:
      "A brass-lidded tin repeating three unfinished notes whenever disturbed. Trace its carbon slip under the desk magnifier.",
    cluePreview: "Music · Keepsake Tin",
  },
  {
    href: "/stories/midnight-garden",
    caseCode: "CASE #404-GRD",
    tag: "Folio & Botanical",
    title: "Midnight Garden Satchel",
    description:
      "Pressed petals and a deckle-edged chapter left outside the round window. Inspect the pigeon-delivered postmark on the sill.",
    cluePreview: "Garden & Story",
  },
  {
    href: "/hoem",
    caseCode: "CASE #404-REC",
    tag: "Destination Recovery",
    title: "The Misspelled Front Door",
    description:
      "Arrived with a transposed destination tag. Watch Inspector Pipkin match typos cleanly back to verified live routes.",
    cluePreview: "Typo Match · Recovers to /",
  },
];

const SURPRISE_ROUTES = [
  "/dreams",
  "/music",
  "/garden",
  "/stories/midnight-garden",
  "/about",
  "/gallery",
  "/travel",
  "/hoem",
  "/missing-parcel",
];

const INQUIRY_STEPS = [
  {
    step: "01",
    icon: Eye,
    label: "Scan the Office",
    detail: "Orbit freely and tap glowing markers on the desk, lamp, and window.",
  },
  {
    step: "02",
    icon: FileSearch,
    label: "Log Three Exhibits",
    detail: "Piece together Pipkin's clues inside Archival Dossier #404.",
  },
  {
    step: "03",
    icon: KeyRound,
    label: "Unseal & Recover",
    detail: "Break the brass wax seal and return to your intended destination.",
  },
];

/**
 * Interactive landing-page entry controls featuring the primary CTA,
 * Surprise Me random mystery launcher, brief field guide, and case cards.
 */
export function ArchiveEntryCards() {
  const lastSurpriseRef = useRef<string | null>(null);
  const [navigatingRandom, setNavigatingRandom] = useState(false);

  function handleSurpriseMe() {
    const candidates = SURPRISE_ROUTES.filter(
      (route) => route !== lastSurpriseRef.current,
    );
    const pool = candidates.length > 0 ? candidates : SURPRISE_ROUTES;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    lastSurpriseRef.current = chosen;
    setNavigatingRandom(true);
    window.location.assign(chosen);
  }

  return (
    <div className="space-y-7">
      {/* Primary CTA Row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link
          href="/missing-parcel"
          prefetch={false}
          className="group relative inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-xl border border-gold/75 bg-gradient-to-b from-[#92324f] to-berry px-7 py-3.5 text-sm font-semibold tracking-[0.1em] text-brown shadow-[0_14px_34px_-12px_rgba(207,161,90,0.42)] transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:from-[#a03959] hover:to-[#8c2d4a] hover:shadow-[0_18px_40px_-12px_rgba(207,161,90,0.58)] active:translate-y-0 active:scale-[0.985] sm:text-[15px]"
        >
          <Compass
            className="h-4 w-4 text-gold transition-transform duration-300 group-hover:rotate-45"
            aria-hidden="true"
          />
          <span>ENTER THE LOST ARCHIVE</span>
          <ArrowRight
            className="h-4 w-4 text-gold/90 transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </Link>

        <button
          type="button"
          onClick={handleSurpriseMe}
          disabled={navigatingRandom}
          className="group inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-gold/40 bg-cream/85 px-5 py-3 text-sm font-medium text-brown shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gold hover:bg-[#2a1d18] active:translate-y-0 active:scale-[0.985] disabled:opacity-70"
        >
          {navigatingRandom ? (
            <Sparkles
              className="h-4 w-4 animate-spin text-gold"
              aria-hidden="true"
            />
          ) : (
            <Shuffle
              className="h-4 w-4 text-gold transition-transform duration-200 group-hover:rotate-12"
              aria-hidden="true"
            />
          )}
          <span>{navigatingRandom ? "Dispatching…" : "Surprise Me"}</span>
        </button>
      </div>

      {/* Concise 3-Step Investigation Briefing */}
      <div className="grid gap-3 rounded-xl border border-gold/25 bg-cream/65 p-4 sm:grid-cols-3 sm:gap-4 sm:p-4">
        {INQUIRY_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.step} className="flex items-start gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-parchment text-gold">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
                  {item.step} · {item.label}
                </p>
                <p className="mt-0.5 text-xs leading-snug text-brown-muted">
                  {item.detail}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Sample Mystery Cards */}
      <div className="space-y-3 border-t border-gold/20 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-gold uppercase">
            Open an Unclaimed File · Live 404 Case Studies
          </p>
          <span className="text-xs text-brown-muted">
            Each URL generates a unique 3D parcel
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {SAMPLE_MYSTERY_CASES.map((item) => (
            <div key={item.href}>
              <Link
                href={item.href}
                prefetch={false}
                className="group flex h-full flex-col justify-between rounded-xl border border-gold/25 bg-cream/75 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-gold/70 hover:bg-[#241814] hover:shadow-[0_14px_30px_-18px_rgba(207,161,90,0.4)] active:translate-y-0 active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
                      {item.caseCode} · {item.tag}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-gold/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-gold"
                      aria-hidden="true"
                    />
                  </div>

                  <h2 className="mt-1.5 font-display text-base font-semibold text-brown sm:text-lg">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-xs leading-relaxed text-brown-muted">
                    {item.description}
                  </p>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-gold/15 pt-2.5">
                  <code className="rounded border border-gold/25 bg-parchment px-2 py-0.5 font-mono text-[11px] text-gold">
                    {item.href}
                  </code>
                  <span className="text-[11px] font-medium text-brown-muted group-hover:text-brown">
                    {item.cluePreview}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
