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
      return `The address for ${generatedParcel.title} is incomplete. I'm examining the postmark.`;
    case "suspicion":
      return `Unusual transit markings on ${generatedParcel.title}. Check the cipher ink under the lamp.`;
    case "laughing":
      return `Well now—${generatedParcel.title} might actually make sense after all.`;
    case "annoyance":
      return `Hold fire on the brassware—I am still cataloging "${generatedParcel.originalPath}".`;
    case "success":
    case "celebration":
      return generatedParcel.pipkinRecoveryMessage;
    case "idle":
      return `Cataloging ${generatedParcel.title} (${generatedParcel.originalPath}). Three exhibits should settle its fate.`;
    default:
      return PIPKIN_DIALOGUE_BY_STATE[state].line;
  }
}

function getMoodAccent(state: PipkinAnimationState): string {
  switch (state) {
    case "celebration":
    case "success":
      return "border-gold/75 bg-gold-soft text-gold shadow-[0_0_20px_-6px_rgba(207,161,90,0.65)]";
    case "panic":
    case "annoyance":
      return "border-berry bg-berry text-brown shadow-[0_0_18px_-6px_rgba(125,41,67,0.7)]";
    case "excited":
    case "laughing":
      return "border-sage/70 bg-sage-soft text-gold";
    default:
      return "border-gold/45 bg-cream text-gold";
  }
}

/**
 * Restrained archival dialogue bar for Inspector Pipkin, featuring live
 * character reaction state, animated mood indicator, and dialogue choices.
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
      className="space-y-3 rounded-xl border border-gold/30 bg-parchment/92 p-4 shadow-[0_18px_38px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md transition-colors sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-start gap-3 sm:items-center">
          <motion.div
            key={state}
            initial={{ scale: 0.9, rotate: -6 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 360, damping: 22 }}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${getMoodAccent(state)}`}
          >
            <Feather className="h-4 w-4" aria-hidden="true" />
          </motion.div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-display text-sm font-semibold tracking-wide text-brown">
                Inspector Pipkin
              </span>
              <span className="inline-flex items-center gap-1.5 rounded border border-gold/25 bg-cream/75 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-gold uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                {entry.label}
              </span>
            </div>

            <motion.p
              key={`${state}-${displayLine}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="mt-1 text-sm leading-relaxed text-brown/92 sm:text-[15px]"
            >
              &ldquo;{displayLine}&rdquo;
            </motion.p>
          </div>
        </div>

        {onSelectState && (
          <div
            role="group"
            aria-label="Pipkin reactions"
            className="flex flex-wrap items-center gap-1.5"
          >
            {REACTION_TABS.map((item) => {
              const active = state === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectState(item)}
                  aria-pressed={active}
                  className={`min-h-[32px] cursor-pointer rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-all duration-150 active:scale-95 ${
                    active
                      ? "border-gold/75 bg-berry text-brown shadow-[0_6px_16px_-8px_rgba(207,161,90,0.6)]"
                      : "border-gold/20 bg-cream/75 text-brown-muted hover:border-gold/50 hover:bg-[#2a1d18] hover:text-brown"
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
          <p className="text-[11px] font-semibold tracking-[0.12em] text-gold uppercase">
            {activePrompt.question}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {activePrompt.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onChooseOption(option)}
                className="min-h-[38px] cursor-pointer rounded-lg border border-gold/35 bg-cream/85 px-3.5 py-1.5 text-xs font-medium text-brown transition-all duration-150 hover:-translate-y-0.5 hover:border-gold hover:bg-berry active:translate-y-0 active:scale-[0.98]"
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
