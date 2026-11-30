"use client";

import { motion } from "framer-motion";
import { MessageCircleHeart, Sparkles } from "lucide-react";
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
    label: "Welcome",
    line: "Oh! Hello there, little wanderer!",
  },
  idle: {
    label: "Idle",
    line: "Keeping watch over the impossible parcel and all misplaced things.",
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
    label: "Confusion",
    line: "Oh my—where did that light or address wander off to?",
  },
  success: {
    label: "Success",
    line: "Yay! Another lost thing found!",
  },
  panic: {
    label: "Panic",
    line: "OH NO. NOT THIS ONE AGAIN.",
  },
  suspicion: {
    label: "Suspicion",
    line: "Wait a minute... something about this postmark is very fishy.",
  },
  laughing: {
    label: "Laughing",
    line: "Hehehe! Honestly, you travelers make my shift so much fun!",
  },
  annoyance: {
    label: "Annoyance",
    line: "Ahem! I am a dignified miniature postal official, thank you very much.",
  },
  celebration: {
    label: "Celebration",
    line: "Hooray! Case closed, parcel sorted, confetti deployed!",
  },
};

const QUICK_REACTION_STATES: PipkinAnimationState[] = [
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
      return generatedParcel.pipkinSpotMessage;
    case "thinking":
      return generatedParcel.pipkinInspectMessage;
    case "success":
    case "celebration":
      return generatedParcel.pipkinRecoveryMessage;
    case "idle":
      return `Keeping watch over ${generatedParcel.title} (${generatedParcel.originalPath}) while we gather clues.`;
    default:
      return PIPKIN_DIALOGUE_BY_STATE[state].line;
  }
}

function getBadgeStyle(state: PipkinAnimationState): string {
  switch (state) {
    case "success":
    case "celebration":
      return "border border-sage/80 bg-sage-soft text-brown";
    case "panic":
    case "annoyance":
      return "border border-berry/35 bg-berry/12 text-berry";
    case "excited":
    case "welcome":
    case "laughing":
      return "border border-gold/80 bg-gold-soft/75 text-brown";
    default:
      return "border border-brown/15 bg-parchment text-berry";
  }
}

/**
 * Interactive storybook dialogue bar for Pipkin, displaying live character
 * reactions, contextual replies, and playable dialogue choices.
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
      className="space-y-3 rounded-2xl border-2 border-brown/15 bg-cream/95 p-3.5 shadow-[0_14px_34px_-22px_rgba(92,64,51,0.28)] sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            aria-label="Pipkin reactions"
            className="flex flex-wrap items-center gap-1"
          >
            {QUICK_REACTION_STATES.map((item) => {
              const active = state === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => onSelectState(item)}
                  aria-pressed={active}
                  className={`min-h-[30px] cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium transition-all active:scale-95 ${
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
      </div>

      {/* Interactive Player Choices */}
      {activePrompt && onChooseOption && (
        <div className="rounded-xl border border-brown/12 bg-parchment/65 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brown">
            <Sparkles className="h-3.5 w-3.5 text-berry" aria-hidden="true" />
            <span>{activePrompt.question}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {activePrompt.options.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => onChooseOption(option)}
                className="min-h-[36px] cursor-pointer rounded-full border border-berry/25 bg-cream px-3.5 py-1.5 text-xs font-medium text-brown shadow-xs transition-all hover:border-berry hover:bg-berry hover:text-cream active:scale-95"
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
