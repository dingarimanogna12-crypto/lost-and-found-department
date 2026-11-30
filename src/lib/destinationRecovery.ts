import type {
  DestinationRecoveryResult,
  DestinationSuggestion,
  VerifiedAppRoute,
} from "@/types/lost-and-found";

/**
 * Verified application routes that actually exist under src/app/.
 * Never add speculative or unimplemented routes here.
 */
export const VERIFIED_APP_ROUTES: VerifiedAppRoute[] = [
  {
    path: "/",
    label: "Main Hall (Bureau Front Desk)",
    description: "The welcoming entrance hall of The Lost & Found Department.",
    keywords: [
      "home",
      "main",
      "hall",
      "index",
      "start",
      "front",
      "desk",
      "bureau",
      "lobby",
      "welcome",
      "entrance",
      "department",
    ],
  },
];

const HOME_ROUTE = VERIFIED_APP_ROUTES[0];

/**
 * Computes optimal string alignment (Damerau-Levenshtein) distance so single
 * transpositions like "hoem" -> "home" or "aboot" -> "about" are scored fairly.
 */
function damerauLevenshtein(a: string, b: string): number {
  const lenA = a.length;
  const lenB = b.length;
  if (lenA === 0) return lenB;
  if (lenB === 0) return lenA;

  const dp: number[][] = Array.from({ length: lenA + 1 }, () =>
    new Array<number>(lenB + 1).fill(0),
  );

  for (let i = 0; i <= lenA; i++) dp[i][0] = i;
  for (let j = 0; j <= lenB; j++) dp[0][j] = j;

  for (let i = 1; i <= lenA; i++) {
    for (let j = 1; j <= lenB; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        val = Math.min(val, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = val;
    }
  }

  return dp[lenA][lenB];
}

function similarityRatio(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - damerauLevenshtein(a, b) / maxLen;
}

/**
 * Matches a normalized missing path against actually existing application routes
 * using exact matching, keyword matching, and typo correction.
 */
export function recoverDestination(
  normalizedPath: string,
  segments: string[],
  tokens: string[],
): DestinationRecoveryResult {
  const lowerPath = normalizedPath.toLowerCase();
  const candidates = new Map<string, DestinationSuggestion>();

  for (const route of VERIFIED_APP_ROUTES) {
    const routePathLower = route.path.toLowerCase();
    const routeSlug = routePathLower.replace(/^\/+|\/+$/g, "");

    // 1. Exact path match (case-insensitive)
    if (lowerPath === routePathLower) {
      candidates.set(route.path, {
        path: route.path,
        label: route.label,
        description: route.description,
        matchType: "exact",
        confidence: 1,
        reason: `Matches the verified route "${route.path}".`,
      });
      continue;
    }

    // 2. Keyword match across path segments and tokens
    const allInputs = Array.from(new Set([...segments, ...tokens])).map((s) =>
      s.toLowerCase(),
    );

    let bestMatch: DestinationSuggestion | null = null;

    for (const input of allInputs) {
      if (!input) continue;

      if (routeSlug && input === routeSlug) {
        bestMatch = {
          path: route.path,
          label: route.label,
          description: route.description,
          matchType: "exact",
          confidence: 0.96,
          reason: `Matches the "${route.label}" address.`,
        };
        break;
      }

      if (route.keywords.includes(input)) {
        const candidate: DestinationSuggestion = {
          path: route.path,
          label: route.label,
          description: route.description,
          matchType: "keyword",
          confidence: 0.88,
          reason: `The clue "${input}" points toward ${route.label}.`,
        };
        if (!bestMatch || candidate.confidence > bestMatch.confidence) {
          bestMatch = candidate;
        }
        continue;
      }

      // 3. Typo correction against route slug and verified keywords
      const targets = routeSlug ? [routeSlug, ...route.keywords] : route.keywords;
      for (const target of targets) {
        if (input.length < 3 || target.length < 3) continue;
        const score = similarityRatio(input, target);
        const distance = damerauLevenshtein(input, target);
        if (score >= 0.72 && distance <= 2) {
          const candidate: DestinationSuggestion = {
            path: route.path,
            label: route.label,
            description: route.description,
            matchType: "typo",
            confidence: Number(score.toFixed(2)),
            reason: `"${input}" looks like a slight misspelling of "${target}".`,
          };
          if (!bestMatch || candidate.confidence > bestMatch.confidence) {
            bestMatch = candidate;
          }
        }
      }
    }

    if (bestMatch) {
      candidates.set(route.path, bestMatch);
    }
  }

  const suggestions = Array.from(candidates.values()).sort(
    (a, b) => b.confidence - a.confidence,
  );

  if (suggestions.length > 0) {
    return {
      hasMatch: true,
      suggestions,
      fallbackMessage:
        "Pipkin cross-checked the ledger and found a likely match.",
      homeRoute: HOME_ROUTE,
    };
  }

  return {
    hasMatch: false,
    suggestions: [],
    fallbackMessage:
      "No matching page exists in this bureau right now, so Pipkin recommends heading back to the Main Hall.",
    homeRoute: HOME_ROUTE,
  };
}
