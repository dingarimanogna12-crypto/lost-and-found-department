"use client";

import { motion } from "framer-motion";
import { Feather } from "lucide-react";
import type {
  DialogueChoiceOption,
  DialogueChoicePrompt,
  GeneratedLostParcel,
  PipkinAnimationState,
} from "@/types/lost-and-found";

export const PIPKIN_DIALOGUE_BY_STATE: Record<
  PipkinAnimationState,
  { label: string; line: string }
> = {
  welcome: {
    label: "On Duty",
    line: "Good evening. Mind the dust, and please don't lean on the brassware.",
  },
  idle: {
    label: "Observing",
    line: "Three clues. One parcel. An alarming amount of paperwork.",
  },
  excited: {
    label: "Discovery",
    line: "Well, now. That actually counts as progress.",
  },
  thinking: {
    label: "Examining",
    line: "The address is incomplete. The confidence is impressive.",
  },
  confused: {
    label: "Perplexed",
    line: "I've seen strange deliveries. This one concerns me.",
  },
  success: {
    label: "Resolved",
    line: "Case filed and properly stamped. Miracles do occur.",
  },
  panic: {
    label: "Alarmed",
    line: "OH NO. NOT THIS ONE AGAIN.",
  },
  suspicion: {
    label: "Suspicious",
    line: "Something about this postmark is deeply irregular.",
  },
  laughing: {
    label: "Amused",
    line: "I am beginning to regret opening this department.",
  },
  annoyance: {
    label: "Exasperated",
    line: "Please don't touch the evidence. ...Too late.",
  },
  celebration: {
    label: "Case Closed",
    line: "Against considerable odds, we actually solved it.",
  },
};

const REACTION_TABS: PipkinAnimationState[] = [
  "panic",
  "suspicion",
  "thinking",
  "laughing",
  "annoyance",
  "celebration",
  "confused",
];

interface PipkinDialogueProps {
  state: PipkinAnimationState;
  customLine?: string | null;
  generatedParcel?: GeneratedLostParcel | null;
  activePrompt?: DialogueChoicePrompt | null;
  onChooseOption?: (option: DialogueChoiceOption) => void;
  onSelectState?: (nextState: PipkinAnimationState) => void;
}

function getContextualLine(
  state: PipkinAnimationState,
  generatedParcel?: GeneratedLostParcel | null,
): string {
  if (!generatedParcel) {
    return PIPKIN_DIALOGUE_BY_STATE[state].line;
  }

  switch (state) {
    case "excited":
      return `Curious—${generatedParcel.title} carries the missing path "${generatedParcel.originalPath}".`;
    case "thinking":
      return `The address for ${generatedParcel.title} is incomplete. The confidence is impressive.`;
    case "success":
    case "celebration":
      return generatedParcel.pipkinRecoveryMessage;
    case "idle":
      return `Cataloging ${generatedParcel.title} (${generatedParcel.originalPath}). Three clues should settle its fate.`;
    default:
      return PIPKIN_DIALOGUE_BY_STATE[state].line;
  }
}

/**
 * Restrained archival dialogue bar for Inspector Pipkin, featuring live
 * character reaction state and interactive dialogue choices.
 */
export function PipkinDialogue({
  state,
  customLine,
  generatedParcel,
  activePrompt,
  onChooseOption,
  onSelectState,
}: PipkinDialogueProps) {
  const entry = PIPKIN_DIALOGUE_BY_STATE[state];
  const displayLine =
    customLine ?? getContextualLine(state, generatedParcel);

  return (
    <section
      aria-label="Pipkin dialogue"
      aria-live="polite"
      className="space-y-3 rounded-xl border border-gold/30 bg-parchment/90 p-3.5 shadow-[0_14px_32px_-18px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/40 bg-berry text-brown">
            <Feather className="h-4 w-4 text-gold" aria-hidden="true" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-semibold tracking-wide text-brown">
                Inspector Pipkin
              </span>
              <span className="border-l border-gold/35 pl-2 text-[11px] font-medium tracking-[0.12em] text-gold uppercase">
                {entry.label}
              </span>
            </div>

            <motion.p
              key={`${state}-${displayLine}`}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="mt-0.5 text-sm leading-snug text-brown/90 sm:text-[15px]"
            >
              &ldquo;{displayLine}&rdquo;
            </motion.p>
          </div>
        </div>

        {onSelectState && (
          <div
            role="group"
            aria-label="Pipkin reactions"
            className="flex flex-wrap items-center gap-1"
          >
            {REACTION_TABS.map((item) => {
              const active = state === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectState(item)}
                  aria-pressed={active}
                  className={`min-h-[28px] cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors active:scale-95 ${
                    active
                      ? "border-gold/70 bg-berry text-brown"
                      : "border-gold/20 bg-cream/70 text-brown-muted hover:border-gold/45 hover:text-brown"
                  }`}
                >
                  {PIPKIN_DIALOGUE_BY_STATE[item].label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activePrompt && onChooseOption && (
        <div className="border-t border-gold/20 pt-3">
          <p className="text-[11px] font-medium tracking-[0.1em] text-gold uppercase">
            {activePrompt.question}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {activePrompt.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onChooseOption(option)}
                className="min-h-[34px] cursor-pointer rounded-lg border border-gold/35 bg-cream/85 px-3 py-1.5 text-xs font-medium text-brown transition-colors hover:border-gold hover:bg-berry active:scale-[0.98]"
              >
                &ldquo;{option.label}&rdquo;
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
