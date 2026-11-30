"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  Eye,
  HelpCircle,
  Home,
  Lock,
  PartyPopper,
  RotateCcw,
  Sparkles,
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
 * Interactive Case Notebook tracking the 3-clue investigation, clue revisiting,
 * final parcel sorting challenge, and celebratory case-completed screen.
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
      className="space-y-4 rounded-3xl border-2 border-brown/15 bg-parchment/55 p-4 shadow-[0_16px_40px_-24px_rgba(92,64,51,0.3)] sm:p-6"
    >
      {/* Header & Objective Indicator */}
      <div className="flex flex-col gap-3 border-b border-brown/12 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-berry px-3 py-0.5 text-[11px] font-semibold tracking-wide text-cream uppercase">
              <BookOpenCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Case File #404
            </span>
            <span className="rounded-full border border-brown/15 bg-cream px-2.5 py-0.5 text-xs font-medium text-brown">
              Clues: {discoveredClues.length} / {clues.length}
            </span>
          </div>

          <h2 className="font-display text-xl font-semibold text-brown sm:text-2xl">
            The Case of the Impossible Parcel
          </h2>
          <p className="text-xs text-brown-muted sm:text-sm">
            Label:{" "}
            <span className="font-semibold text-berry">
              {IMPOSSIBLE_PARCEL_LABEL}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!caseSolved && (
            <button
              type="button"
              onClick={onOpenDialoguePrompt}
              className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-berry/30 bg-cream px-3.5 py-1.5 text-xs font-medium text-berry shadow-xs transition-all hover:bg-berry hover:text-cream active:scale-95"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chat with Pipkin</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRestartCase}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-brown/20 bg-cream px-3.5 py-1.5 text-xs font-medium text-brown shadow-xs transition-all hover:border-berry/40 hover:bg-gold-soft/45 active:scale-95"
          >
            <RotateCcw className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            <span>Restart Case</span>
          </button>
        </div>
      </div>

      {/* Three-Clue Grid */}
      <div className="grid gap-3 md:grid-cols-3">
        {clues.map((clue) => {
          const found = discoveredClues.includes(clue.id);
          return (
            <div
              key={clue.id}
              className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 transition-colors ${
                found
                  ? "border-sage/85 bg-cream shadow-xs"
                  : "border-brown/12 bg-cream/65"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold tracking-wider text-berry uppercase">
                    Clue #{clue.number} · {clue.sourceLabel}
                  </span>
                  {found ? (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-emerald-700"
                      aria-label="Discovered"
                    />
                  ) : (
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-brown-muted"
                      aria-label="Locked"
                    />
                  )}
                </div>

                <h3 className="mt-1 font-display text-base font-semibold text-brown">
                  {found ? clue.title : "Undiscovered Clue"}
                </h3>

                {found ? (
                  <div className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-brown-muted">
                    <p className="text-brown">{clue.summary}</p>
                    <p className="italic">{clue.funnyNote}</p>
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs leading-relaxed text-brown-muted">
                    {clue.hint}
                  </p>
                )}
              </div>

              <div className="mt-3 pt-2 border-t border-brown/10">
                {found ? (
                  <button
                    type="button"
                    onClick={() => onRevisitClue(clue)}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-berry hover:underline"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Revisit clue</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onFocusHotspot(CLUE_TO_PRESET[clue.id])}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-brown hover:text-berry hover:underline"
                  >
                    <Compass className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
                    <span>Focus camera here</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Final Sorting Challenge (Unlocked after 3 clues) */}
      {allCluesFound && !caseSolved && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border-2 border-gold bg-gold-soft/45 p-4 shadow-sm sm:p-5"
        >
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-berry uppercase">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Final Challenge · Sort the Impossible Parcel</span>
          </div>
          <h3 className="mt-1 font-display text-lg font-semibold text-brown sm:text-xl">
            {sortingPrompt}
          </h3>

          {wrongChoiceMessage && (
            <p
              role="alert"
              className="mt-2 rounded-xl border border-berry/30 bg-cream px-3 py-2 text-xs font-medium text-berry"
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
                className="flex cursor-pointer flex-col justify-between rounded-2xl border-2 border-brown/15 bg-cream p-3.5 text-left shadow-xs transition-all hover:border-berry hover:bg-parchment/80 active:scale-[0.98]"
              >
                <div>
                  <p className="font-display text-sm font-semibold text-brown">
                    {option.label}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-brown-muted">
                    {option.subtitle}
                  </p>
                </div>
                <span className="mt-2.5 text-xs font-medium text-berry">
                  Send to this chute →
                </span>
              </button>
            ))}
          </div>
        </motion.div>
      )}

      {/* Case Completed Celebration Screen */}
      {caseSolved && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border-2 border-sage bg-sage-soft/75 p-4 shadow-sm sm:p-5"
        >
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wider text-berry uppercase">
            <PartyPopper className="h-4 w-4" aria-hidden="true" />
            <span>Case Closed · Parcel Unsealed!</span>
          </div>

          <h3 className="mt-1 font-display text-xl font-semibold text-brown">
            {parcel.title} Delivered!
          </h3>

          <p className="mt-1.5 rounded-xl border border-brown/12 bg-cream/95 px-3.5 py-2.5 text-sm leading-relaxed text-brown">
            {revealedContents}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-brown-muted">
              Original missing URL:{" "}
              <code className="rounded bg-cream px-1.5 py-0.5 font-mono text-berry">
                {parcel.originalPath}
              </code>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {parcel.recovery.hasMatch && parcel.recovery.suggestions[0] && (
                <Link
                  href={parcel.recovery.suggestions[0].path}
                  onClick={onRecoverNavigate}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-berry px-4 py-1.5 text-xs font-medium text-cream shadow-xs transition-all hover:bg-berry-hover active:scale-95"
                >
                  <span>Recover {parcel.recovery.suggestions[0].label}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              )}

              <Link
                href="/"
                onClick={onRecoverNavigate}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-brown/20 bg-cream px-4 py-1.5 text-xs font-medium text-brown transition-all hover:bg-parchment active:scale-95"
              >
                <Home className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Return to Home</span>
              </Link>

              <button
                type="button"
                onClick={onRestartCase}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-berry/30 bg-cream px-4 py-1.5 text-xs font-medium text-berry transition-all hover:bg-berry hover:text-cream active:scale-95"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
