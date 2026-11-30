import type {
  DialogueChoicePrompt,
  GeneratedLostParcel,
  MysteryClue,
  ShelfParcelHumor,
  SortingOption,
} from "@/types/lost-and-found";

export const IMPOSSIBLE_PARCEL_LABEL =
  "TO: SOMEONE WHO DEFINITELY HAD THEIR LIFE TOGETHER.";

/**
 * Generates the three archival investigation clues for The Case of the
 * Impossible Parcel, incorporating the visitor's missing URL and parcel theme.
 */
export function buildMysteryClues(parcel: GeneratedLostParcel): MysteryClue[] {
  return [
    {
      id: "ticket",
      number: 1,
      title: "Misrouted Delivery Ticket",
      sourceLabel: "Detective Desk",
      hint: "Sweep the magnifying glass over the ledger ticket on the counter.",
      summary: `Ledger Entry #404-A: "Requested '${parcel.originalPath}'. Sender provided high confidence and zero valid street numbers."`,
      funnyNote:
        "Margin note: 'Handle gently. Contains unfiled ambition.'",
    },
    {
      id: "postcard",
      number: 2,
      title: "Secret-Ink Postcard",
      sourceLabel: "Banker's Lamp",
      hint: "Throw the brass switch on the desk lamp to reveal hidden ink.",
      summary: `Thermal script: "${parcel.clue} Route via the ${parcel.theme.toUpperCase()} archival chute."`,
      funnyNote:
        "Footnote: 'If found after midnight, offer black tea and lower expectations.'",
    },
    {
      id: "stamp",
      number: 3,
      title: "Window-Sill Dispatch Seal",
      sourceLabel: "Round Window",
      hint: "Inspect the exterior glass of the round window on the left wall.",
      summary: `Official Postmark: "CLASS: ${parcel.objectType.toUpperCase()} — ${parcel.recovery.hasMatch ? `VERIFIED ROUTE: ${parcel.recovery.suggestions[0].label}` : "RETURN TO MAIN HALL"}"`,
      funnyNote:
        "Dropped on the sill by an overworked pigeon who left no forwarding address.",
    },
  ];
}

/**
 * Interactive dialogue choices where the visitor's answer determines Pipkin's
 * physical reaction and dry-witty reply.
 */
export const MYSTERY_DIALOGUE_PROMPTS: Record<
  "contents" | "fourthWall",
  DialogueChoicePrompt
> = {
  contents: {
    id: "contents",
    question: "Before I sign the intake form—what do you suspect is inside?",
    options: [
      {
        id: "million-dollars",
        label: "A million dollars?",
        pipkinReaction: "suspicion",
        pipkinReply:
          "If it held a million dollars, I wouldn't be auditing misprints at a miniature desk. Listen closely—it rattles like paperclips and regret.",
      },
      {
        id: "missing-motivation",
        label: "Someone's missing motivation.",
        pipkinReaction: "laughing",
        pipkinReply:
          "Remarkably plausible. Handle with care—lost motivation bruises on impact and smells faintly of lukewarm espresso.",
      },
      {
        id: "angry-pigeon",
        label: "A very angry pigeon.",
        pipkinReaction: "panic",
        pipkinReply:
          "Do not joke about that. The last pigeon that cleared customs here audited my stamp drawer and refused to leave.",
        parcelWobble: true,
      },
    ],
  },
  fourthWall: {
    id: "fourthWall",
    question:
      "Between us: why are we conducting a full forensic inquiry on a 404 page?",
    options: [
      {
        id: "wrong-url",
        label: "Someone mistyped the address.",
        pipkinReaction: "laughing",
        pipkinReply:
          "Human thumbs remain our most reliable source of overtime. Carry on.",
      },
      {
        id: "pet-clerk",
        label: "I came to inspect the inspector.",
        pipkinReaction: "celebration",
        pipkinReply:
          "I am a senior postal archivist, thank you. Though I suppose the brass badge does catch the light.",
      },
      {
        id: "check-404",
        label: "Verifying it still returns HTTP 404.",
        pipkinReaction: "suspicion",
        pipkinReply:
          "Genuine HTTP 404, signed and sealed. Do I look like a dishonest 200 redirect to you?",
      },
    ],
  },
};

/**
 * Dry, intelligent investigator commentary and physical surprises for the six
 * archival shelf curios.
 */
export const SHELF_PARCEL_HUMOR: Record<string, ShelfParcelHumor> = {
  "parcel-berry-box": {
    reaction: "laughing",
    pipkinLine:
      "Please don't touch the evidence. ...Too late. That Velvet Ribbon Parcel emits an aristocratic squeak when disturbed.",
    surpriseTag: "Physical anomaly: Emits a restrained velvet squeak.",
  },
  "parcel-starlight-scroll": {
    reaction: "suspicion",
    pipkinLine:
      "That brass map cylinder has pointed steadily toward the kettle since Tuesday. Entirely useless for navigation.",
    surpriseTag: "Physical anomaly: Internal compass ignores magnetic north.",
  },
  "parcel-sunlit-hatbox": {
    reaction: "panic",
    pipkinLine:
      "Careful—something inside the milliner's box just sneezed. I have decided not to open it during this fiscal quarter.",
    surpriseTag: "Physical anomaly: Faint sneeze detected inside lid.",
  },
  "parcel-twine-satchel": {
    reaction: "confused",
    pipkinLine:
      "An overdue library ledger from 1842. Someone owes four thousand acorns in compound interest.",
    surpriseTag: "Archival note: Overdue slip stamped 1842.",
  },
  "parcel-keepsake-tin": {
    reaction: "thinking",
    pipkinLine:
      "The Sage Keepsake Chest ticks faster whenever someone says 'submission deadline'. Unsettling.",
    surpriseTag: "Physical anomaly: Audible pocket-watch cadence.",
  },
  "parcel-striped-post": {
    reaction: "annoyance",
    pipkinLine:
      "I am beginning to regret opening this department. That packet contains solely sticky notes reading 'Per my last URL.'",
    surpriseTag: "Archival note: Marked 'Per my previous request.'",
  },
};

/**
 * Builds the 3 sorting destinations for the final resolution challenge.
 */
export function buildSortingChallenge(parcel: GeneratedLostParcel): {
  prompt: string;
  options: SortingOption[];
  revealedContents: string;
} {
  const correctLabel = parcel.recovery.hasMatch
    ? parcel.recovery.suggestions[0].label
    : `Archival Vault: ${parcel.title}`;

  const correctSubtitle = parcel.recovery.hasMatch
    ? `Verified destination (${parcel.recovery.suggestions[0].path}) · Matches Ticket & Stamp`
    : `Matches the ${parcel.objectType} seal and secret-ink postcard`;

  return {
    prompt: `Three clues logged. Choose the proper destination chute for "${parcel.title}".`,
    options: [
      {
        id: "wrong-terms",
        label: "Basement Vault of Unread Terms & Conditions",
        subtitle: "Chute #99 · Sealed since 1998",
        isCorrect: false,
        feedbackTitle: "Incorrect Chute.",
        pipkinReaction: "annoyance",
        pipkinFeedback:
          "That vault is already jammed with cookie notices. Re-read the secret-ink postcard before I file a formal sigh.",
      },
      {
        id: "correct-chute",
        label: correctLabel,
        subtitle: correctSubtitle,
        isCorrect: true,
        feedbackTitle: "Verified Match.",
        pipkinReaction: "celebration",
        pipkinFeedback: `Impeccable deduction. "${parcel.title}" clears customs—unsealing the parcel now.`,
      },
      {
        id: "wrong-limbo",
        label: "Bureaucratic Limbo (Mezzanine 404½)",
        subtitle: "Endless Hold Music · Est. Forever",
        isCorrect: false,
        feedbackTitle: "Wrong Floor.",
        pipkinReaction: "confused",
        pipkinFeedback:
          "Amusing, yet strictly forbidden by Clue #3's window seal. Examine the stamp category again.",
      },
    ],
    revealedContents: `Unsealed from "${parcel.title}": One (1) Slightly Crumpled Spare Motivation, a Brass Duck of Unwavering Focus, Three Unmatched Socks, and a Validated Return Pass from "${parcel.originalPath}".`,
  };
}
