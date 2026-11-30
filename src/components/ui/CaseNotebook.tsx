"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Compass,
  Eye,
  FileText,
  Home,
  Lock,
  MessageSquare,
  RotateCcw,
} from "lucide-react";
import { IMPOSSIBLE_PARCEL_LABEL } from "@/lib/mysteryData";
import type {
  CameraFocusPreset,
  ClueId,
  GeneratedLostParcel,
  MysteryClue,
  SortingOption,
} from "@/types/lost-and-found";

interface CaseNotebookProps {
  parcel: GeneratedLostParcel;
  clues: MysteryClue[];
  discoveredClues: ClueId[];
  sortingOptions: SortingOption[];
  sortingPrompt: string;
  revealedContents: string;
  wrongChoiceMessage: string | null;
  caseSolved: boolean;
  onFocusHotspot: (preset: CameraFocusPreset) => void;
  onRevisitClue: (clue: MysteryClue) => void;
  onSelectSortingOption: (option: SortingOption) => void;
  onOpenDialoguePrompt: () => void;
  onRestartCase: () => void;
  onRecoverNavigate: () => void;
}

const CLUE_TO_PRESET: Record<ClueId, CameraFocusPreset> = {
  ticket: "desk",
  postcard: "lamp",
  stamp: "window",
};

/**
 * Archival investigation dossier displaying clue progression, hotspot camera
 * cues, final sorting resolution, and case completion details.
 */
export function CaseNotebook({
  parcel,
  clues,
  discoveredClues,
  sortingOptions,
  sortingPrompt,
  revealedContents,
  wrongChoiceMessage,
  caseSolved,
  onFocusHotspot,
  onRevisitClue,
  onSelectSortingOption,
  onOpenDialoguePrompt,
  onRestartCase,
  onRecoverNavigate,
}: CaseNotebookProps) {
  const allCluesFound = discoveredClues.length === clues.length;

  return (
    <section
      aria-label="Case Notebook and Mystery Progression"
      className="space-y-4 rounded-xl border border-gold/30 bg-parchment/90 p-4 shadow-[0_18px_40px_-22px_rgba(0,0,0,0.8)] backdrop-blur-md sm:p-6"
    >
      {/* Dossier Header */}
      <div className="flex flex-col gap-3 border-b border-gold/20 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2.5 text-[11px] font-medium tracking-[0.14em] text-gold uppercase">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              Archival Dossier #404
            </span>
            <span className="text-gold/40">•</span>
            <span>
              Evidence {discoveredClues.length} of {clues.length}
            </span>
          </div>

          <h2 className="font-display text-xl font-semibold tracking-tight text-brown sm:text-2xl">
            The Case of the Impossible Parcel
          </h2>
          <p className="font-mono text-xs text-brown-muted">
            {IMPOSSIBLE_PARCEL_LABEL}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!caseSolved && (
            <button
              type="button"
              onClick={onOpenDialoguePrompt}
              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/35 bg-cream/85 px-3 py-1.5 text-xs font-medium text-brown transition-colors hover:border-gold hover:bg-berry active:scale-[0.98]"
            >
              <MessageSquare className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span>Consult Pipkin</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRestartCase}
            className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/25 bg-cream/70 px-3 py-1.5 text-xs font-medium text-brown-muted transition-colors hover:border-gold/50 hover:text-brown active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            <span>Restart Case</span>
          </button>
        </div>
      </div>

      {/* Concise Guided Inquiry Steps */}
      {!caseSolved && (
        <div
          aria-label="Investigation guide"
          className="grid gap-2 rounded-lg border border-gold/20 bg-cream/65 px-3.5 py-2.5 text-xs sm:grid-cols-3 sm:gap-3"
        >
          <div className="flex items-center gap-2 text-brown-muted">
            <span className="font-mono text-[11px] font-semibold text-gold">
              01
            </span>
            <span>
              Tap the glowing <strong className="font-medium text-brown">Desk, Lamp &amp; Window</strong> markers in 3D.
            </span>
          </div>
          <div className="flex items-center gap-2 text-brown-muted">
            <span className="font-mono text-[11px] font-semibold text-gold">
              02
            </span>
            <span>
              Compare findings and log all <strong className="font-medium text-brown">3 Exhibits</strong> below.
            </span>
          </div>
          <div className="flex items-center gap-2 text-brown-muted">
            <span className="font-mono text-[11px] font-semibold text-gold">
              03
            </span>
            <span>
              Choose the right <strong className="font-medium text-brown">Dispatch Chute</strong> to unseal &amp; recover.
            </span>
          </div>
        </div>
      )}

      {/* Evidence Ledger Slots */}
      <div className="grid gap-3 md:grid-cols-3">
        {clues.map((clue) => {
          const found = discoveredClues.includes(clue.id);
          return (
            <div
              key={clue.id}
              className={`flex flex-col justify-between rounded-lg border p-3.5 transition-all duration-200 ${
                found
                  ? "border-sage/60 bg-sage-soft/55 shadow-[0_10px_24px_-18px_rgba(111,148,129,0.55)]"
                  : "border-gold/20 bg-cream/65 hover:border-gold/45"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold tracking-[0.14em] text-gold uppercase">
                    Exhibit 0{clue.number} · {clue.sourceLabel}
                  </span>
                  {found ? (
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-sage"
                      aria-label="Discovered"
                    />
                  ) : (
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-brown-muted/70"
                      aria-label="Locked"
                    />
                  )}
                </div>

                <h3 className="mt-1 font-display text-base font-semibold text-brown">
                  {found ? clue.title : "Unlogged Evidence"}
                </h3>

                {found ? (
                  <div className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-brown-muted">
                    <p className="text-brown/90">{clue.summary}</p>
                    <p className="italic">{clue.funnyNote}</p>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs leading-relaxed text-brown-muted">
                    {clue.hint}
                  </p>
                )}
              </div>

              <div className="mt-3 border-t border-gold/15 pt-2">
                {found ? (
                  <button
                    type="button"
                    onClick={() => onRevisitClue(clue)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-gold hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect exhibit</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFocusHotspot(CLUE_TO_PRESET[clue.id])}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-brown-muted hover:text-gold"
                  >
                    <Compass className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                    <span>Pan camera to {clue.sourceLabel}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Final Sorting Resolution */}
      {allCluesFound && !caseSolved && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-lg border border-gold/45 bg-gold-soft/45 p-4 sm:p-5"
        >
          <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
            Final Resolution · Dispatch Sorting
          </p>
          <h3 className="mt-1 font-display text-lg font-semibold text-brown">
            {sortingPrompt}
          </h3>

          {wrongChoiceMessage && (
            <p
              role="alert"
              className="mt-2.5 rounded-md border border-berry/60 bg-berry/25 px-3 py-2 text-xs text-brown"
            >
              {wrongChoiceMessage}
            </p>
          )}

          <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {sortingOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onSelectSortingOption(option)}
                className="flex cursor-pointer flex-col justify-between rounded-lg border border-gold/30 bg-cream/85 p-3.5 text-left transition-colors hover:border-gold hover:bg-berry/35 active:scale-[0.98]"
              >
                <div>
                  <p className="font-display text-sm font-semibold text-brown">
                    {option.label}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-brown-muted">
                    {option.subtitle}
                  </p>
                </div>
                <span className="mt-2.5 text-[11px] font-medium tracking-wide text-gold uppercase">
                  Route Parcel →
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Case Closed Archival Summary */}
      {caseSolved && (
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-lg border border-sage/70 bg-sage-soft/75 p-4 sm:p-5"
        >
          <p className="text-[11px] font-semibold tracking-[0.14em] text-gold uppercase">
            Case Closed · Parcel Unsealed
          </p>
          <h3 className="mt-1 font-display text-xl font-semibold text-brown">
            {parcel.title} Cleared Customs
          </h3>

          <p className="mt-2 rounded-md border border-gold/25 bg-cream/80 px-3.5 py-2.5 text-sm leading-relaxed text-brown">
            {revealedContents}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-brown-muted">
              Original missing URL:{" "}
              <code className="rounded bg-cream/90 px-1.5 py-0.5 font-mono text-gold">
                {parcel.originalPath}
              </code>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {parcel.recovery.hasMatch && parcel.recovery.suggestions[0] && (
                <Link
                  href={parcel.recovery.suggestions[0].path}
                  onClick={onRecoverNavigate}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-gold/40 bg-berry px-4 py-1.5 text-xs font-medium text-brown transition-colors hover:bg-berry-hover active:scale-[0.98]"
                >
                  <span>Recover {parcel.recovery.suggestions[0].label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/"
                onClick={onRecoverNavigate}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-gold/30 bg-cream/85 px-4 py-1.5 text-xs font-medium text-brown transition-colors hover:border-gold hover:bg-berry/30 active:scale-[0.98]"
              >
                <Home className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Return to Main Hall</span>
              </Link>

              <button
                type="button"
                onClick={onRestartCase}
                className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-gold/25 bg-cream/65 px-4 py-1.5 text-xs font-medium text-brown-muted transition-colors hover:border-gold hover:text-brown active:scale-[0.98]"
              >
                <RotateCcw className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                <span>Reopen Inquiry</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
