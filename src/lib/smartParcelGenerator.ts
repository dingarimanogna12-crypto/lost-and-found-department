import { recoverDestination } from "@/lib/destinationRecovery";
import type {
  GeneratedLostParcel,
  NormalizedMissingUrl,
  ParcelVariant,
} from "@/types/lost-and-found";

interface ThemeRule {
  theme: string;
  keywords: string[];
  title: string;
  objectType: string;
  subtitle: string;
  description: string;
  backstory: string;
  clue: string;
  variant: ParcelVariant;
  primaryColor: string;
  accentColor: string;
  sealColor: string;
  weightLabel: string;
}

const THEME_RULES: ThemeRule[] = [
  {
    theme: "dreams",
    keywords: [
      "dream",
      "dreams",
      "sleep",
      "moon",
      "moonlight",
      "star",
      "stars",
      "midnight",
      "night",
      "lullaby",
      "slumber",
      "cloud",
    ],
    title: "Moonlight Dream Box",
    objectType: "Velvet Nighttime Keepsake",
    subtitle: "Stardust-dusted parcel from the midnight shelf",
    description:
      "A plum-berry keepsake box humming softly like a half-remembered daydream.",
    backstory:
      "Left beside the night-owl post chute just before dawn, wrapped in moonbeam ribbon.",
    clue: "Tucked inside is a folded star chart etched with drowsy constellations.",
    variant: "ribbon-box",
    primaryColor: "#7A4573",
    accentColor: "#FBE7C2",
    sealColor: "#E7A948",
    weightLabel: "240 g",
  },
  {
    theme: "music",
    keywords: [
      "music",
      "song",
      "songs",
      "melody",
      "melodies",
      "sound",
      "sounds",
      "tune",
      "tunes",
      "note",
      "notes",
      "chorus",
      "piano",
      "symphony",
      "audio",
    ],
    title: "Melody Parcel",
    objectType: "Harmonic Keepsake Tin",
    subtitle: "Wind-up parcel echoing a stray chorus",
    description:
      "A resonant miniature tin that hums three gentle chimes whenever lifted.",
    backstory:
      "Delivered by a whistling sparrow who forgot which sheet-music cabinet it came from.",
    clue: "Brass music-box teeth inside still repeat an unfinished waltz.",
    variant: "keepsake-tin",
    primaryColor: "#A34063",
    accentColor: "#E7A948",
    sealColor: "#FFF8F1",
    weightLabel: "315 g",
  },
  {
    theme: "garden",
    keywords: [
      "garden",
      "gardens",
      "flower",
      "flowers",
      "plant",
      "plants",
      "seed",
      "seeds",
      "bloom",
      "petal",
      "petals",
      "fern",
      "botanical",
      "meadow",
      "forest",
    ],
    title: "Garden Keepsake Pouch",
    objectType: "Botanical Seed Satchel",
    subtitle: "Pressed-petal parcel tied in linen twine",
    description:
      "A warm sage-and-kraft parcel fragrant with chamomile, clover, and cedar.",
    backstory:
      "Found tucked beneath a sunlit potting bench after a summer rainstorm.",
    clue: "A tiny greenhouse seed packet inside is labeled with forgotten soil notes.",
    variant: "twine-satchel",
    primaryColor: "#63856A",
    accentColor: "#FFF8F1",
    sealColor: "#A34063",
    weightLabel: "290 g",
  },
  {
    theme: "story",
    keywords: [
      "story",
      "stories",
      "book",
      "books",
      "tale",
      "tales",
      "chapter",
      "chapters",
      "novel",
      "page",
      "pages",
      "folio",
      "library",
      "chronicle",
    ],
    title: "Storybook Parcel",
    objectType: "Gilded Folio Packet",
    subtitle: "Ribbon-bound bundle of misplaced chapters",
    description:
      "A striped airmail-style folio holding crisp deckle-edged pages waiting for an ending.",
    backstory:
      "Slipped out of a traveling storyteller's satchel somewhere between chapter three and four.",
    clue: "The bookmark ribbon stops mid-sentence right where a path turned left.",
    variant: "striped-post",
    primaryColor: "#C87D64",
    accentColor: "#A34063",
    sealColor: "#E7A948",
    weightLabel: "380 g",
  },
  {
    theme: "identity",
    keywords: [
      "about",
      "aboot",
      "profile",
      "team",
      "bio",
      "staff",
      "author",
      "authors",
      "creator",
      "people",
      "contact",
      "who",
    ],
    title: "Identity Letter",
    objectType: "Wax-Sealed Calling Card",
    subtitle: "Cream-wrapped introduction dossier",
    description:
      "A neat parchment bundle sealed with berry wax and crisp brass corner tabs.",
    backstory:
      "Addressed to an inquisitive visitor hoping to learn who keeps this tiny bureau tidy.",
    clue: "Inside lies an embossed calling card smudged with fountain ink.",
    variant: "hatbox",
    primaryColor: "#E4C087",
    accentColor: "#A34063",
    sealColor: "#5C4033",
    weightLabel: "165 g",
  },
  {
    theme: "memory",
    keywords: [
      "photo",
      "photos",
      "gallery",
      "gallary",
      "image",
      "images",
      "picture",
      "pictures",
      "album",
      "memory",
      "memories",
      "portrait",
      "art",
    ],
    title: "Memory Photograph Parcel",
    objectType: "Framed Keepsake Box",
    subtitle: "Sun-faded portrait case tied in satin",
    description:
      "A warm ochre-and-berry keepsake box safeguarding sepia snapshots and ticket stubs.",
    backstory:
      "Placed on the sorting counter when someone tried to revisit an old album shelf.",
    clue: "A penciled caption on the back reads only the missing address.",
    variant: "ribbon-box",
    primaryColor: "#B85D6F",
    accentColor: "#FBE7C2",
    sealColor: "#5C4033",
    weightLabel: "350 g",
  },
  {
    theme: "travel",
    keywords: [
      "travel",
      "map",
      "maps",
      "journey",
      "voyage",
      "compass",
      "atlas",
      "route",
      "path",
      "explore",
      "adventure",
      "parcel",
      "missing",
    ],
    title: "Explorer's Map Tube",
    objectType: "Brass-Capped Wayfinder Cylinder",
    subtitle: "Rolled cartographer's scroll for wayward routes",
    description:
      "A teal-and-brass cylindrical scroll tube rattling softly with tiny trail markers.",
    backstory:
      "Returned to the Lost & Found desk by a weary compass whose needle spun in circles.",
    clue: "Unrolling the parchment reveals crossroads leading back to the Main Hall.",
    variant: "scroll-tube",
    primaryColor: "#487673",
    accentColor: "#E7A948",
    sealColor: "#A34063",
    weightLabel: "210 g",
  },
];

const FALLBACK_VARIANTS: Array<{
  variant: ParcelVariant;
  noun: string;
  primaryColor: string;
  accentColor: string;
  sealColor: string;
}> = [
  {
    variant: "ribbon-box",
    noun: "Curio Box",
    primaryColor: "#A34063",
    accentColor: "#FBE7C2",
    sealColor: "#E7A948",
  },
  {
    variant: "twine-satchel",
    noun: "Post Satchel",
    primaryColor: "#C59467",
    accentColor: "#FFF8F1",
    sealColor: "#A34063",
  },
  {
    variant: "hatbox",
    noun: "Hatbox Parcel",
    primaryColor: "#E7C284",
    accentColor: "#A34063",
    sealColor: "#5C4033",
  },
  {
    variant: "keepsake-tin",
    noun: "Keepsake Tin",
    primaryColor: "#63856A",
    accentColor: "#E7A948",
    sealColor: "#FFF8F1",
  },
  {
    variant: "striped-post",
    noun: "Dispatch Packet",
    primaryColor: "#DC9E8C",
    accentColor: "#A34063",
    sealColor: "#E7A948",
  },
  {
    variant: "scroll-tube",
    noun: "Scroll Cylinder",
    primaryColor: "#4E7A76",
    accentColor: "#E7A948",
    sealColor: "#A34063",
  },
];

/**
 * Deterministic 32-bit FNV-1a hash so the same URL always produces the same parcel.
 */
function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function toTitleCase(word: string): string {
  if (!word) return "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

/**
 * Safely normalizes any missing URL pathname (ignoring query strings/hashes,
 * handling encoded segments, trailing slashes, and malformed inputs).
 */
export function normalizeMissingPathname(
  rawInput: string | null | undefined,
): NormalizedMissingUrl {
  const raw = (rawInput ?? "").trim();
  // Strip any accidental query string or fragment
  const pathOnly = raw.split(/[?#]/)[0] ?? "";

  const rawSegments = pathOnly
    .split("/")
    .map((seg) => safeDecodeSegment(seg).trim())
    .filter((seg) => seg.length > 0);

  const sanitizedSegments = rawSegments
    .map((seg) => seg.replace(/[^\p{L}\p{N}._-]+/gu, "-").replace(/^-+|-+$/g, ""))
    .filter((seg) => seg.length > 0);

  const normalizedPath =
    sanitizedSegments.length > 0 ? `/${sanitizedSegments.join("/")}` : "/";

  const tokens = sanitizedSegments
    .flatMap((seg) => seg.split(/[-_.\s]+/))
    .map((t) => t.toLowerCase())
    .filter((t) => t.length > 0);

  const displayLabel =
    sanitizedSegments.length > 0
      ? sanitizedSegments
          .flatMap((s) => s.split(/[-_.\s]+/))
          .filter(Boolean)
          .slice(0, 3)
          .map(toTitleCase)
          .join(" ")
      : "Wayward Address";

  return {
    rawPathname: pathOnly || "/",
    normalizedPath,
    segments: sanitizedSegments.map((s) => s.toLowerCase()),
    tokens,
    displayLabel: displayLabel || "Wayward Address",
  };
}

/**
 * Generates a deterministic, URL-aware lost parcel for any missing route.
 */
export function generateSmartParcel(
  rawPathname: string | null | undefined,
): GeneratedLostParcel {
  const normalized = normalizeMissingPathname(rawPathname);
  const hash = hashString(normalized.normalizedPath.toLowerCase());
  const catalogNum = 700 + (hash % 299);
  const catalogCode = `LF-${catalogNum}`;
  const stableId = `generated-${hash.toString(16)}`;

  // Score all theme rules by matching path tokens
  const matchedThemes: Array<{ rule: ThemeRule; score: number; matchedToken: string }> =
    [];

  for (const rule of THEME_RULES) {
    let score = 0;
    let matchedToken = "";
    for (const token of normalized.tokens) {
      if (rule.keywords.includes(token)) {
        score += 3;
        matchedToken = matchedToken || token;
      } else if (
        token.length >= 4 &&
        rule.keywords.some((kw) => kw.includes(token) || token.includes(kw))
      ) {
        score += 1;
        matchedToken = matchedToken || token;
      }
    }
    if (score > 0) {
      matchedThemes.push({ rule, score, matchedToken });
    }
  }

  matchedThemes.sort((a, b) => b.score - a.score);

  const recovery = recoverDestination(
    normalized.normalizedPath,
    normalized.segments,
    normalized.tokens,
  );

  const primaryMatch = matchedThemes[0];
  const secondaryMatch = matchedThemes[1];

  // Featured position on the front-left of the reception counter cushion
  const basePosition: [number, number, number] = [-0.55, 1.19, -0.02];
  const baseRotation: [number, number, number] =
    primaryMatch?.rule.variant === "scroll-tube"
      ? [0.05, 0.24, Math.PI / 2 - 0.08]
      : [0, 0.22, 0];

  if (primaryMatch) {
    const { rule, matchedToken } = primaryMatch;
    const isBlended =
      Boolean(secondaryMatch) || normalized.segments.length > 1;

    const contextualTitle =
      isBlended && normalized.displayLabel !== toTitleCase(matchedToken)
        ? `${normalized.displayLabel} ${rule.title.split(" ").slice(-1)[0]}`
        : rule.title;

    const subtitle = secondaryMatch
      ? `${rule.subtitle} · woven with ${secondaryMatch.rule.theme} notes`
      : rule.subtitle;

    const clue = isBlended
      ? `${rule.clue} Its luggage tag clearly reads "${normalized.normalizedPath}".`
      : rule.clue;

    return {
      id: stableId,
      isGenerated: true,
      catalogCode,
      title: contextualTitle,
      cubbyLabel: "Reception Arrival Cushion",
      objectType: rule.objectType,
      subtitle,
      description: rule.description,
      backstory: `${rule.backstory} Logged directly from "${normalized.normalizedPath}".`,
      clue,
      originalPath: normalized.normalizedPath,
      theme: secondaryMatch
        ? `${rule.theme}-${secondaryMatch.rule.theme}`
        : rule.theme,
      weightLabel: rule.weightLabel,
      variant: rule.variant,
      primaryColor: rule.primaryColor,
      accentColor: rule.accentColor,
      sealColor: rule.sealColor,
      position: basePosition,
      rotation: baseRotation,
      recovery,
      pipkinSpotMessage: `Wait a second! This ${contextualTitle} has "${normalized.normalizedPath}" written right on it!`,
      pipkinInspectMessage: `There's a clue inside the ${contextualTitle}—${clue}`,
      pipkinRecoveryMessage: recovery.hasMatch
        ? `Ah-ha! I think "${contextualTitle}" belongs at ${recovery.suggestions[0].label}!`
        : `Hmm... "${normalized.normalizedPath}" isn't on our map yet, but the Main Hall is right this way!`,
    };
  }

  // Deterministic path-derived fallback object for unmatched URLs
  const style = FALLBACK_VARIANTS[hash % FALLBACK_VARIANTS.length];
  const fallbackWeight = `${180 + (hash % 360)} g`;
  const title = `${normalized.displayLabel} ${style.noun}`;
  const clue = `Stamped with "${normalized.normalizedPath}" in faded berry ink and tied with a stray postmark ribbon.`;

  return {
    id: stableId,
    isGenerated: true,
    catalogCode,
    title,
    cubbyLabel: "Reception Arrival Cushion",
    objectType: `Unlisted ${style.noun}`,
    subtitle: `Mystery parcel addressed to ${normalized.normalizedPath}`,
    description: `A one-of-a-kind ${style.noun.toLowerCase()} bearing the curious label "${normalized.displayLabel}".`,
    backstory: `Arrived via the pneumatic mail tube moments after you asked for "${normalized.normalizedPath}".`,
    clue,
    originalPath: normalized.normalizedPath,
    theme: "unlisted",
    weightLabel: fallbackWeight,
    variant: style.variant,
    primaryColor: style.primaryColor,
    accentColor: style.accentColor,
    sealColor: style.sealColor,
    position: basePosition,
    rotation:
      style.variant === "scroll-tube"
        ? [0.05, 0.24, Math.PI / 2 - 0.08]
        : [0, 0.22, 0],
    recovery,
    pipkinSpotMessage: `Wait a second! This ${title} has "${normalized.normalizedPath}" written right on it!`,
    pipkinInspectMessage: `There's a clue inside the ${title}—${clue}`,
    pipkinRecoveryMessage: recovery.hasMatch
      ? `Ah-ha! I think "${title}" belongs at ${recovery.suggestions[0].label}!`
      : `Hmm... "${normalized.normalizedPath}" isn't on our shelves yet, so let's head back to the Main Hall!`,
  };
}
