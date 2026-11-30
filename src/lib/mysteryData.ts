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
 * Generates the three interactive clues for The Case of the Impossible Parcel,
 * dynamically incorporating the visitor's missing URL and generated parcel theme.
 */
export function buildMysteryClues(parcel: GeneratedLostParcel): MysteryClue[] {
  return [
    {
      id: "ticket",
      number: 1,
      title: "Suspicious Delivery Ticket",
      sourceLabel: "Detective Desk Ledger",
      hint: "Inspect the open ledger & delivery ticket on the reception counter.",
      summary: `Priority Stub #404-A: "Reroute to '${parcel.originalPath}'. Sender insists they had their life together five minutes ago."`,
      funnyNote:
        "Stamped 'FRAGILE: CONTAINS PURE AUDACITY & 3 UNREAD REMINDERS.'",
    },
    {
      id: "postcard",
      number: 2,
      title: "Secret-Ink Postcard",
      sourceLabel: "Banker's Desk Lamp",
      hint: "Toggle or shine the warm brass desk lamp to reveal hidden ink.",
      summary: `Hidden golden script: "Dear wanderer, ${parcel.clue} Return via the ${parcel.theme.toUpperCase()} sorting chute."`,
      funnyNote:
        "P.S. Do NOT feed this parcel after midnight. It prefers Earl Grey.",
    },
    {
      id: "stamp",
      number: 3,
      title: "Airborne Parcel Stamp",
      sourceLabel: "Round Sunlit Window",
      hint: "Look outside the round window on the left wall for unexpected mail.",
      summary: `Official Wax Seal: "CATEGORY: ${parcel.objectType.toUpperCase()} — ${parcel.recovery.hasMatch ? `VALID DESTINATION: ${parcel.recovery.suggestions[0].label}` : "SAFE RETURN TO MAIN HALL"}"`,
      funnyNote:
        "Delivered by an overcaffeinated carrier pigeon who refused to sign a receipt.",
    },
  ];
}

/**
 * Interactive dialogue choices where the player's answer shapes Pipkin's reaction.
 */
export const MYSTERY_DIALOGUE_PROMPTS: Record<
  "contents" | "fourthWall",
  DialogueChoicePrompt
> = {
  contents: {
    id: "contents",
    question: "What do you think is inside this impossible parcel?",
    options: [
      {
        id: "million-dollars",
        label: "A million dollars?",
        pipkinReaction: "suspicion",
        pipkinReply:
          "If there were a million dollars in here, I wouldn't be working the 404 shift in a wool coat. Let me shake it... nope, sounds like paperclips.",
      },
      {
        id: "missing-motivation",
        label: "Someone's missing motivation.",
        pipkinReaction: "laughing",
        pipkinReply:
          "Oof, too real, traveler! Handle it gently—misplaced motivation bruises easily and smells faintly of cold coffee.",
      },
      {
        id: "angry-pigeon",
        label: "A very angry pigeon.",
        pipkinReaction: "panic",
        pipkinReply:
          "DON'T SAY THAT! Last time a pigeon arrived at this desk, it audited my stamp drawer and stole my lunch!",
        parcelWobble: true,
      },
    ],
  },
  fourthWall: {
    id: "fourthWall",
    question:
      "Wait a second... why are WE exploring a 3D post office on a 404 page anyway?",
    options: [
      {
        id: "wrong-url",
        label: "Because someone typed the wrong URL.",
        pipkinReaction: "laughing",
        pipkinReply:
          "Classic human thumbs! Honestly, typos keep this tiny department in business.",
      },
      {
        id: "pet-clerk",
        label: "I only came to see Pipkin.",
        pipkinReaction: "celebration",
        pipkinReply:
          "I am a dignified postal official! ...Okay, fine, you get one celebratory hop.",
      },
      {
        id: "check-404",
        label: "Making sure it still returns HTTP 404.",
        pipkinReaction: "suspicion",
        pipkinReply:
          "Of course it's a real HTTP 404! Do I look like a sneaky 200 redirect in a tiny hat?!",
      },
    ],
  },
};

/**
 * Unique funny descriptions and surprise reactions for each of the 6 shelf parcels.
 */
export const SHELF_PARCEL_HUMOR: Record<string, ShelfParcelHumor> = {
  "parcel-berry-box": {
    reaction: "laughing",
    pipkinLine:
      "Careful! Every time you tap the Velvet Ribbon Parcel, it squeaks like a polite teacup.",
    surpriseTag: "Surprise: Emits a tiny aristocratic squeak!",
  },
  "parcel-starlight-scroll": {
    reaction: "suspicion",
    pipkinLine:
      "That Brass-Capped Map Tube only points toward snacks. Completely useless for navigation.",
    surpriseTag: "Surprise: Compass needle spins straight toward tea time.",
  },
  "parcel-sunlit-hatbox": {
    reaction: "panic",
    pipkinLine:
      "Whoa—something inside the Milliner's Box just sneezed! Definitely not our impossible parcel!",
    surpriseTag: "Surprise: A tiny feather drifted out of the lid!",
  },
  "parcel-twine-satchel": {
    reaction: "confused",
    pipkinLine:
      "That Cross-Tied Kraft Bundle has an overdue library slip from 1842. Someone owes 4,000 acorns in late fees.",
    surpriseTag: "Surprise: Overdue receipt dated 1842.",
  },
  "parcel-keepsake-tin": {
    reaction: "thinking",
    pipkinLine:
      "The Sage Keepsake Chest ticks faster whenever someone whispers 'deadline'. Very mysterious.",
    surpriseTag: "Surprise: Ticks dramatically in 4/4 time.",
  },
  "parcel-striped-post": {
    reaction: "annoyance",
    pipkinLine:
      "Ugh, that Airmail Packet just holds passive-aggressive sticky notes from past browsers.",
    surpriseTag: "Surprise: Note inside reads 'Per my previous URL...'",
  },
};

/**
 * Builds the 3 plausible sorting destinations for the final challenge.
 */
export function buildSortingChallenge(parcel: GeneratedLostParcel): {
  prompt: string;
  options: SortingOption[];
  revealedContents: string;
} {
  const correctLabel = parcel.recovery.hasMatch
    ? parcel.recovery.suggestions[0].label
    : `Bureau of ${parcel.title} (${parcel.theme.toUpperCase()} Archive)`;

  const correctSubtitle = parcel.recovery.hasMatch
    ? `Verified route (${parcel.recovery.suggestions[0].path}) — matches Stamp & Ticket!`
    : `Matches the ${parcel.objectType} seal and secret-ink postcard!`;

  return {
    prompt: `All three clues point to one proper sorting chute for "${parcel.title}". Where does it belong?`,
    options: [
      {
        id: "wrong-terms",
        label: "The Vault of Unread Terms & Conditions",
        subtitle: "Basement Chute #99 · Never opened since 1998",
        isCorrect: false,
        feedbackTitle: "Wrong Chute!",
        pipkinReaction: "annoyance",
        pipkinFeedback:
          "Nope! That vault is already jammed with cookies banners—check your secret-ink postcard clue again!",
      },
      {
        id: "correct-chute",
        label: correctLabel,
        subtitle: correctSubtitle,
        isCorrect: true,
        feedbackTitle: "Case Solved!",
        pipkinReaction: "celebration",
        pipkinFeedback: `BINGO! "${parcel.title}" belongs right here! Opening the impossible parcel now!`,
      },
      {
        id: "wrong-limbo",
        label: "Bureaucratic Limbo (Floor 404½)",
        subtitle: "Endless Hold Music · Please wait 400 years",
        isCorrect: false,
        feedbackTitle: "Oh dear, wrong floor!",
        pipkinReaction: "confused",
        pipkinFeedback:
          "Haha, tempting—but Clue #3's window stamp explicitly forbids sending adorable parcels to Floor 404½! Try another!",
      },
    ],
    revealedContents: `Inside "${parcel.title}": One (1) Slightly Crumpled Spare Motivation, a Pocket Golden Duck of Eternal Focus, Three Unmatched Socks, and a VIP Pass back from "${parcel.originalPath}"!`,
  };
}
