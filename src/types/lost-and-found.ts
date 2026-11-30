/**
 * Core domain types for The Lost & Found Department.
 */

export type ParcelVariant =
  | "ribbon-box"
  | "scroll-tube"
  | "hatbox"
  | "twine-satchel"
  | "keepsake-tin"
  | "striped-post";

export interface LostParcel {
  id: string;
  catalogCode: string;
  title: string;
  cubbyLabel: string;
  clue: string;
  weightLabel: string;
  variant: ParcelVariant;
  primaryColor: string;
  accentColor: string;
  sealColor: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

export interface VerifiedAppRoute {
  path: string;
  label: string;
  description: string;
  keywords: string[];
}

export interface DestinationSuggestion {
  path: string;
  label: string;
  description: string;
  matchType: "exact" | "keyword" | "typo";
  confidence: number;
  reason: string;
}

export interface DestinationRecoveryResult {
  hasMatch: boolean;
  suggestions: DestinationSuggestion[];
  fallbackMessage: string;
  homeRoute: VerifiedAppRoute;
}

export interface NormalizedMissingUrl {
  rawPathname: string;
  normalizedPath: string;
  segments: string[];
  tokens: string[];
  displayLabel: string;
}

export interface GeneratedLostParcel extends LostParcel {
  isGenerated: true;
  objectType: string;
  subtitle: string;
  description: string;
  backstory: string;
  originalPath: string;
  theme: string;
  recovery: DestinationRecoveryResult;
  pipkinSpotMessage: string;
  pipkinInspectMessage: string;
  pipkinRecoveryMessage: string;
}

export type InspectableParcel = LostParcel | GeneratedLostParcel;

export function isGeneratedParcel(
  parcel: InspectableParcel,
): parcel is GeneratedLostParcel {
  return "isGenerated" in parcel && parcel.isGenerated === true;
}

export type PipkinAnimationState =
  | "idle"
  | "welcome"
  | "thinking"
  | "excited"
  | "confused"
  | "success"
  | "panic"
  | "suspicion"
  | "laughing"
  | "annoyance"
  | "celebration";

export type CameraFocusPreset =
  | "overview"
  | "intro-closeup"
  | "intro-push"
  | "intro-pipkin"
  | "intro-label"
  | "final-closeup"
  | "counter-parcel"
  | "desk"
  | "lamp"
  | "window"
  | "shelves"
  | "pipkin";

export type ClueId = "ticket" | "postcard" | "stamp";

export interface MysteryClue {
  id: ClueId;
  number: 1 | 2 | 3;
  title: string;
  sourceLabel: string;
  hint: string;
  summary: string;
  funnyNote: string;
}

export interface DialogueChoiceOption {
  id: string;
  label: string;
  pipkinReaction: PipkinAnimationState;
  pipkinReply: string;
  parcelWobble?: boolean;
}

export interface DialogueChoicePrompt {
  id: string;
  question: string;
  options: DialogueChoiceOption[];
}

export interface SortingOption {
  id: string;
  label: string;
  subtitle: string;
  isCorrect: boolean;
  feedbackTitle: string;
  pipkinReaction: PipkinAnimationState;
  pipkinFeedback: string;
}

export interface ShelfParcelHumor {
  reaction: PipkinAnimationState;
  pipkinLine: string;
  surpriseTag: string;
}

export interface LostOfficeStageProps {
  stageLabel?: string;
}
