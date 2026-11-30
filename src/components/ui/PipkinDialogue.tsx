"use client";

import { motion } from "framer-motion";
import { MessageCircleHeart } from "lucide-react";
import type {
  GeneratedLostParcel,
  PipkinAnimationState,
} from "@/types/lost-and-found";

export const PIPKIN_DIALOGUE_BY_STATE: Record<
  PipkinAnimationState,
  { label: string; line: string }
> = {
  welcome: {
    label: "Welcome",
    line: "Oh! Hello there, little wanderer!",
  },
  idle: {
    label: "Idle",
    line: "Keeping watch over all the misplaced parcels.",
  },
  excited: {
    label: "Excited",
    line: "Look what we found!",
  },
  thinking: {
    label: "Thinking",
    line: "Hmm... where could this belong?",
  },
  confused: {
    label: "Confused",
    line: "Oh my—where did that light or address wander off to?",
  },
  success: {
    label: "Success",
    line: "Yay! Another lost thing found!",
  },
};

const ALL_STATES: PipkinAnimationState[] = [
  "idle",
  "welcome",
  "thinking",
  "excited",
  "confused",
  "success",
];

interface PipkinDialogueProps {
  state: PipkinAnimationState;
  customLine?: string | null;
  generatedParcel?: GeneratedLostParcel | null;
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
      return generatedParcel.pipkinSpotMessage;
    case "thinking":
      return generatedParcel.pipkinInspectMessage;
    case "success":
      return generatedParcel.pipkinRecoveryMessage;
    case "idle":
      return `Keeping watch over ${generatedParcel.title} (${generatedParcel.originalPath}) and the shelf parcels.`;
    case "confused":
      return `Hmm... "${generatedParcel.originalPath}" is quite a riddle—let's check the desk lamp and ledger!`;
    default:
      return PIPKIN_DIALOGUE_BY_STATE[state].line;
  }
}

function getBadgeStyle(state: PipkinAnimationState): string {
  switch (state) {
    case "success":
      return "border border-sage/80 bg-sage-soft text-brown";
    case "excited":
    case "welcome":
      return "border border-gold/80 bg-gold-soft/75 text-brown";
    default:
      return "border border-brown/10 bg-parchment text-berry";
  }
}

/**
 * Storybook dialogue bar showing Pipkin's current expression, URL-aware speech
 * line, and interactive animation-state controls.
 */
export function PipkinDialogue({
  state,
  customLine,
  generatedParcel,
  onSelectState,
}: PipkinDialogueProps) {
  const entry = PIPKIN_DIALOGUE_BY_STATE[state];
  const displayLine =
    customLine ?? getContextualLine(state, generatedParcel);

  return (
    <section
      aria-label="Pipkin dialogue"
      aria-live="polite"
      className="flex flex-col gap-3 rounded-2xl border-2 border-brown/15 bg-cream/95 p-3.5 shadow-[0_14px_34px_-22px_rgba(92,64,51,0.28)] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
    >
      <div className="flex items-start gap-3 sm:items-center">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-berry/25 bg-berry text-cream shadow-xs">
          <MessageCircleHeart className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-sm font-semibold text-brown">
              Pipkin
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${getBadgeStyle(state)}`}
            >
              {entry.label}
            </span>
          </div>

          <motion.p
            key={`${state}-${displayLine}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            className="mt-0.5 text-sm leading-snug text-brown-muted sm:text-[15px]"
          >
            &ldquo;{displayLine}&rdquo;
          </motion.p>
        </div>
      </div>

      {onSelectState && (
        <div
          role="group"
          aria-label="Pipkin animation states"
          className="flex flex-wrap items-center gap-1.5"
        >
          {ALL_STATES.map((item) => {
            const active = state === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onSelectState(item)}
                aria-pressed={active}
                className={`min-h-[32px] cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all active:scale-95 ${
                  active
                    ? "bg-berry text-cream shadow-xs"
                    : "border border-brown/15 bg-parchment/80 text-brown hover:border-berry/40 hover:bg-parchment"
                }`}
              >
                {PIPKIN_DIALOGUE_BY_STATE[item].label}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
