import { GoogleGenAI, Type } from "@google/genai";
import type { CatTraits } from "../../src/types/cat";

export interface NormalisedBio {
  archetype: string;
  quirk: string;
  traits: CatTraits;
}

const STRICT_INDOOR_RE =
  /\b(indoor[- ]only|strictly indoors?|indoors? only|100%\s*indoors?|indoor forever)\b/i;
const OUTDOOR_ACCESS_RE =
  /\b(supervised (?:outside|outdoor)|supervised time outside|enclosed (?:outside|outdoor)|secure catio|catio access)\b/i;
const MOSTLY_INDOOR_RE = /\bmostly indoors?\b/i;
const INDOORS_AT_NIGHT_RE =
  /\b(inside (?:with you )?at night|indoors? at night|safely inside at night)\b/i;

const NO_OTHER_PETS_RE = /\b(no other pets|only pet)\b/i;
const ONLY_CAT_RE =
  /\b(only cat|no other cats|not a fan of other cats|without other cats|single[- ]cat)\b/i;
const BONDED_PAIR_RE =
  /\b(bonded pair|must be adopted together|adopted together)\b/i;
const CAT_FRIENDLY_RE =
  /\b(company of another [a-z -]*(?:cat|kitty|feline)|live with (?:other|another) [a-z ,\/-]*(?:cats?|kitty|feline)|sharing (?:her|his|their) (?:home|space) with another (?:cat|kitty|feline)|open to meet cats|fond of making friends with other felines|making friends with other cats|cat[- ]friendly|good with other cats)\b/i;

const NO_DOGS_RE =
  /\b(no dogs|without dogs|dog[- ]free|not suited to dogs|not a fan of dogs)\b/i;
const DOG_FRIENDLY_RE =
  /\b(dog[- ]friendly|cat[- ]savvy dogs?|good with dogs|socialised with [a-z -]*dogs?|lived with dogs|with cats & an outside dog|open to meet dogs)\b/i;

const CHILD_AGE_CUTOFF_RE =
  /\b(?:(?:no|without)\s+(?:children|kids)\s+under\s+(\d+)|open to meet (?:kids|children)\s*\((\d+)\s*yrs?\+\))/i;
const NO_YOUNG_CHILDREN_RE =
  /\b(?:no|without)\s+(?:other\s+pets\s+(?:or|and)\s+)?young(?:er)?\s+(?:children|kids)\b/i;
const NO_CHILDREN_RE =
  /\b(?:no children|without children|no kids|without kids|(?:teenage\/)?adults?[- ]only)\b/i;
const MULTIPLE_ADULTS_RE = /\bmultiple adults\b/i;
const KID_FRIENDLY_RE =
  /\b(kid[- ]friendly|good with (?:gentle )?(?:children|kids)|friendly with (?:gentle )?(?:children|kids)|suits? families with (?:children|kids)|suit [a-z ,-]*(?:children|kids)|open to meet (?:kids|children)\s*(?:\((?:all ages|any age)\)|of (?:all|any) ages?)|great mate for (?:kids|children))\b/i;

const QUIET_HOUSEHOLD_RE =
  /\b(quiet(?:er)?(?:,\s*calm|,\s*stress[- ]free|\s+low[- ]energy)?\s+(?:forever\s+)?(?:home|household|environment)|calm,\s*stress[- ]free\s+(?:forever\s+)?(?:home|household|environment)|peaceful\s+(?:home|household|environment)|without\s+loud\s+noises)\b/i;
const EXPERIENCED_GUARDIAN_RE =
  /\bexperienced(?:,\s*cat[- ]savvy)?\s+(?:cat\s+)?(?:guardian|owner|adopter|home)\b/i;
const FIV_RE = /\bfiv(?:\+|\s+positive)\b/i;
const MED_OR_DIET_MONITORING_RE =
  /\b(daily medication|medication (?:and (?:special )?diet )?can be monitored|special diet can be monitored|feline asthma)\b/i;

const NON_HOME_FLUFF_RE =
  /\b(treats?|snacks?|pats?|cuddles?|smooches?|purrs?|brushing|brush|teaser|toys?|cat beds?|food bowls?|chatterbox|meows?)\b/i;

export function isStrictlyIndoorBio(bioRaw: string): boolean {
  return (
    STRICT_INDOOR_RE.test(bioRaw) &&
    !OUTDOOR_ACCESS_RE.test(bioRaw) &&
    !MOSTLY_INDOOR_RE.test(bioRaw)
  );
}

export function extractGroundedBooleanTraits(bioRaw: string): {
  indoor_only: boolean;
  kid_friendly: boolean;
  cat_friendly: boolean;
  dog_friendly: boolean;
} {
  const hasChildRestriction =
    CHILD_AGE_CUTOFF_RE.test(bioRaw) ||
    NO_YOUNG_CHILDREN_RE.test(bioRaw) ||
    NO_CHILDREN_RE.test(bioRaw);
  const hasCatRestriction =
    NO_OTHER_PETS_RE.test(bioRaw) || ONLY_CAT_RE.test(bioRaw);
  const hasDogRestriction =
    NO_OTHER_PETS_RE.test(bioRaw) || NO_DOGS_RE.test(bioRaw);

  return {
    indoor_only: isStrictlyIndoorBio(bioRaw),
    kid_friendly: !hasChildRestriction && KID_FRIENDLY_RE.test(bioRaw),
    cat_friendly:
      !hasCatRestriction &&
      (CAT_FRIENDLY_RE.test(bioRaw) || BONDED_PAIR_RE.test(bioRaw)),
    dog_friendly: !hasDogRestriction && DOG_FRIENDLY_RE.test(bioRaw),
  };
}

export function extractGroundedHomeRequirements(bioRaw: string): string[] {
  const items: string[] = [];

  // 1. Living setup / indoor-outdoor rules
  if (isStrictlyIndoorBio(bioRaw)) {
    items.push("Strictly indoor home");
  } else if (OUTDOOR_ACCESS_RE.test(bioRaw)) {
    const isEnclosed = /\benclosed (?:outside|outdoor)\b/i.test(bioRaw);
    const hasMostlyIndoor = MOSTLY_INDOOR_RE.test(bioRaw);
    if (INDOORS_AT_NIGHT_RE.test(bioRaw)) {
      if (hasMostlyIndoor) {
        items.push(
          isEnclosed
            ? "Mostly indoor (enclosed daytime access, indoors at night)"
            : "Mostly indoor (supervised daytime access, indoors at night)"
        );
      } else {
        items.push(
          isEnclosed
            ? "Enclosed daytime outdoor access (indoors at night)"
            : "Supervised daytime outdoor access (indoors at night)"
        );
      }
    } else {
      items.push(
        isEnclosed
          ? "Indoor or enclosed outdoor access"
          : "Indoor or supervised outdoor access"
      );
    }
  } else if (MOSTLY_INDOOR_RE.test(bioRaw)) {
    items.push("Mostly indoor home");
  }

  // 2. Other pets / cats / dogs
  if (NO_OTHER_PETS_RE.test(bioRaw)) {
    items.push("No other pets");
  } else {
    if (ONLY_CAT_RE.test(bioRaw)) {
      items.push("Prefers to be the only cat");
    } else if (BONDED_PAIR_RE.test(bioRaw)) {
      items.push("Bonded pair (adopt together)");
    } else if (CAT_FRIENDLY_RE.test(bioRaw)) {
      items.push("Can live with another friendly cat");
    }

    if (NO_DOGS_RE.test(bioRaw)) {
      items.push("Best in a home without dogs");
    } else if (DOG_FRIENDLY_RE.test(bioRaw)) {
      items.push("Socialised with cat-savvy dogs");
    }
  }

  // 3. Children / household age
  const childAgeMatch = bioRaw.match(CHILD_AGE_CUTOFF_RE);
  if (childAgeMatch) {
    items.push(`No children under ${childAgeMatch[1] || childAgeMatch[2]}`);
  } else if (NO_YOUNG_CHILDREN_RE.test(bioRaw)) {
    items.push("No young children");
  } else if (NO_CHILDREN_RE.test(bioRaw)) {
    items.push("Adult-only household");
  } else if (MULTIPLE_ADULTS_RE.test(bioRaw)) {
    items.push("Multiple-adult household");
  } else if (KID_FRIENDLY_RE.test(bioRaw)) {
    items.push("Friendly with gentle children");
  }

  // 4. Household environment & specialist care
  if (QUIET_HOUSEHOLD_RE.test(bioRaw)) {
    items.push("Quiet, calm household");
  }

  if (EXPERIENCED_GUARDIAN_RE.test(bioRaw)) {
    items.push("Experienced cat guardian");
  }

  if (FIV_RE.test(bioRaw)) {
    items.push("FIV+ indoor management");
  }

  return items;
}

export function verifyGroundedHomeRequirements(
  candidates: unknown,
  bioRaw: string
): string[] {
  if (!Array.isArray(candidates)) {
    return extractGroundedHomeRequirements(bioRaw);
  }

  const verified: string[] = [];
  const seen = new Set<string>();

  for (const rawItem of candidates) {
    if (typeof rawItem !== "string") continue;
    const item = rawItem.trim();
    if (!item || item.length > 80) continue;
    if (NON_HOME_FLUFF_RE.test(item)) continue;

    let matchedDimension = false;
    let grounded = true;

    // Living setup / indoor-outdoor claim
    if (/\b(indoors?|inside|outdoors?|outside|catio|enclosed)\b/i.test(item)) {
      matchedDimension = true;
      if (
        !/\b(indoors?|inside|outdoors?|outside|catio|enclosed)\b/i.test(bioRaw)
      ) {
        grounded = false;
      } else if (
        /\b(strictly indoors?|indoor[- ]only|indoors? only)\b/i.test(item) &&
        !isStrictlyIndoorBio(bioRaw)
      ) {
        grounded = false;
      } else if (
        /\bsupervised\b/i.test(item) &&
        !/\bsupervised\b/i.test(bioRaw)
      ) {
        grounded = false;
      } else if (/\benclosed\b/i.test(item) && !/\benclosed\b/i.test(bioRaw)) {
        grounded = false;
      }
    }

    // Other cats / other pets claim
    if (
      /\b(only cat|other cats?|another [a-z -]*(?:cat|kitty|feline)|other felines?|other pets?|only pet|bonded|single[- ]cat|multi[- ]cat|cat[- ]friendly)\b/i.test(
        item
      )
    ) {
      matchedDimension = true;
      if (
        !(
          NO_OTHER_PETS_RE.test(bioRaw) ||
          ONLY_CAT_RE.test(bioRaw) ||
          BONDED_PAIR_RE.test(bioRaw) ||
          CAT_FRIENDLY_RE.test(bioRaw)
        )
      ) {
        grounded = false;
      }
    }

    // Dog claim
    if (/\bdogs?\b/i.test(item)) {
      matchedDimension = true;
      if (
        !(
          NO_OTHER_PETS_RE.test(bioRaw) ||
          NO_DOGS_RE.test(bioRaw) ||
          DOG_FRIENDLY_RE.test(bioRaw)
        )
      ) {
        grounded = false;
      }
    }

    // Children / adult / teen household claim
    if (/\b(child|children|kids?|teens?|adults?|younger)\b/i.test(item)) {
      matchedDimension = true;
      if (
        !(
          CHILD_AGE_CUTOFF_RE.test(bioRaw) ||
          NO_YOUNG_CHILDREN_RE.test(bioRaw) ||
          NO_CHILDREN_RE.test(bioRaw) ||
          MULTIPLE_ADULTS_RE.test(bioRaw) ||
          KID_FRIENDLY_RE.test(bioRaw)
        )
      ) {
        grounded = false;
      }
    }

    // Quiet / calm / peaceful / stress-free household claim
    if (
      /\b(quiet|calm|peaceful|stress[- ]free|low[- ]energy|noises?)\b/i.test(
        item
      )
    ) {
      matchedDimension = true;
      if (!QUIET_HOUSEHOLD_RE.test(bioRaw)) {
        grounded = false;
      }
    }

    // Experienced guardian claim
    if (/\b(experienced|guardian)\b/i.test(item)) {
      matchedDimension = true;
      if (!EXPERIENCED_GUARDIAN_RE.test(bioRaw)) {
        grounded = false;
      }
    }

    // Medical / diet / FIV monitoring claim
    if (
      /\b(medication|meds|special diet|diet monitoring|asthma|fiv)\b/i.test(
        item
      )
    ) {
      matchedDimension = true;
      if (
        !(MED_OR_DIET_MONITORING_RE.test(bioRaw) || FIV_RE.test(bioRaw))
      ) {
        grounded = false;
      }
    }

    if (!matchedDimension || !grounded) continue;

    const canonicalItem =
      /^(?:strictly\s+)?indoors?[- ]only(?:\s+forever)?(?:\s+home)?$/i.test(
        item
      )
        ? "Strictly indoor home"
        : item;

    const dedupeKey = canonicalItem.toLowerCase();
    if (!seen.has(dedupeKey)) {
      seen.add(dedupeKey);
      verified.push(canonicalItem);
    }
  }

  if (verified.length > 0) {
    return verified;
  }

  return extractGroundedHomeRequirements(bioRaw);
}

const BIO_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    archetype: {
      type: Type.STRING,
      description:
        "A 2-3 word personality archetype grounded in the bio (e.g. 'Quiet Companion', 'Playful Explorer').",
    },
    quirk: {
      type: Type.STRING,
      description:
        "One short factual sentence (max 15 words) from the bio.",
    },
    energy: {
      type: Type.STRING,
      enum: ["low", "moderate", "high"],
    },
    vibe: {
      type: Type.STRING,
      enum: ["velcro", "independent", "playful", "calm"],
    },
    kid_friendly: {
      type: Type.BOOLEAN,
      description:
        "True ONLY if the bio explicitly states the cat is good/friendly with children; otherwise false.",
    },
    cat_friendly: {
      type: Type.BOOLEAN,
      description:
        "True ONLY if the bio explicitly states the cat enjoys or can live with other cats; otherwise false.",
    },
    dog_friendly: {
      type: Type.BOOLEAN,
      description:
        "True ONLY if the bio explicitly states the cat is comfortable or socialised with dogs; otherwise false.",
    },
    indoor_only: {
      type: Type.BOOLEAN,
      description:
        "True ONLY if the bio explicitly requires an indoor-only / strictly indoor home; otherwise false.",
    },
    tlc_level: {
      type: Type.STRING,
      enum: ["standard", "extra_patience", "special_needs"],
    },
    good_to_know: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description:
        "Short home-requirement labels in Australian English ONLY for household or living-setup requirements explicitly stated in the bio (e.g. 'Strictly indoor home', 'Mostly indoor home', 'Supervised daytime outdoor access (indoors at night)', 'Prefers to be the only cat', 'Can live with another friendly cat', 'No other pets', 'Best in a home without dogs', 'No young children', 'No children under 6', 'No children under 12', 'Multiple-adult household', 'Quiet, calm household', 'Experienced cat guardian'). Return [] if the bio states no explicit home or household requirements. NEVER infer or default to 'only cat', 'no dogs', 'adult/teen household', or 'indoor-only' unless explicitly stated in the bio.",
    },
    tldr_summary: {
      type: Type.OBJECT,
      properties: {
        vibe: {
          type: Type.STRING,
          description:
            "Crisp bullet for Vibe based strictly on facts in the bio.",
        },
        ideal_home: {
          type: Type.STRING,
          description:
            "Crisp bullet for Ideal home based strictly on facts in the bio.",
        },
        care_notes: {
          type: Type.STRING,
          description:
            "Crisp bullet for Care notes based strictly on facts in the bio.",
        },
      },
      required: ["vibe", "ideal_home", "care_notes"],
    },
  },
  required: [
    "archetype",
    "quirk",
    "energy",
    "vibe",
    "kid_friendly",
    "cat_friendly",
    "dog_friendly",
    "indoor_only",
    "tlc_level",
    "good_to_know",
    "tldr_summary",
  ],
};

function heuristicFallback(bioRaw: string): NormalisedBio {
  const lower = bioRaw.toLowerCase();
  const isFiv = FIV_RE.test(bioRaw);
  const isShy =
    lower.includes("shy") ||
    lower.includes("patient") ||
    lower.includes("timid");
  const groundedBooleans = extractGroundedBooleanTraits(bioRaw);
  const groundedHomeReqs = extractGroundedHomeRequirements(bioRaw);

  return {
    archetype: isFiv ? "Gentle Soul" : "Sydney Companion",
    quirk: "Listed for adoption in Greater Sydney.",
    traits: {
      energy:
        lower.includes("kitten") || lower.includes("playful")
          ? "high"
          : "moderate",
      vibe:
        lower.includes("lap") || lower.includes("cuddle") ? "velcro" : "calm",
      kid_friendly: groundedBooleans.kid_friendly,
      cat_friendly: groundedBooleans.cat_friendly,
      dog_friendly: groundedBooleans.dog_friendly,
      indoor_only: groundedBooleans.indoor_only,
      tlc_level: isFiv ? "special_needs" : isShy ? "extra_patience" : "standard",
      fiv_positive: isFiv || undefined,
      bonded_pair: BONDED_PAIR_RE.test(bioRaw) || undefined,
      good_to_know: groundedHomeReqs,
      tldr_summary: {
        vibe: isShy
          ? "Shy at first; needs time to settle in"
          : "Described as affectionate in the shelter listing",
        ideal_home:
          groundedHomeReqs.length > 0
            ? groundedHomeReqs.join("; ")
            : "Not specified in listing",
        care_notes: isFiv
          ? "FIV+ (indoor-only management)"
          : "Standard shelter vet work",
      },
    },
  };
}

export async function normaliseBioWithGemini(
  name: string,
  bioRaw: string
): Promise<NormalisedBio> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return heuristicFallback(bioRaw);
  }

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Normalise this Sydney cat adoption bio for "${name}" into structured traits, verified home requirements (good_to_know), and a grounded 3-bullet TL;DR.\n\nBio:\n${bioRaw}`,
      config: {
        systemInstruction:
          "Summarise only facts explicitly stated in the rescue bio in Australian English across 3 crisp bullets (Vibe, Ideal home, Care notes) and extract home requirements (good_to_know) ONLY when explicitly supported by the bio. Do not invent traits, exaggerate, or add marketing fluff. Never infer or default to 'only cat', 'no dogs', 'adult/teen household', or 'indoor-only' unless stated in the bio; return [] for good_to_know when no explicit home requirements are stated.",
        responseMimeType: "application/json",
        responseSchema: BIO_SCHEMA,
        temperature: 0.1,
      },
    });

    const text = response.text;
    if (!text) return heuristicFallback(bioRaw);

    const parsed = JSON.parse(text);
    const groundedBooleans = extractGroundedBooleanTraits(bioRaw);
    const verifiedHomeReqs = verifyGroundedHomeRequirements(
      parsed.good_to_know,
      bioRaw
    );

    return {
      archetype: parsed.archetype,
      quirk: parsed.quirk,
      traits: {
        energy: parsed.energy,
        vibe: parsed.vibe,
        kid_friendly: Boolean(parsed.kid_friendly) && groundedBooleans.kid_friendly,
        cat_friendly: Boolean(parsed.cat_friendly) && groundedBooleans.cat_friendly,
        dog_friendly: Boolean(parsed.dog_friendly) && groundedBooleans.dog_friendly,
        indoor_only: Boolean(parsed.indoor_only)
          ? groundedBooleans.indoor_only
          : groundedBooleans.indoor_only,
        tlc_level: parsed.tlc_level,
        fiv_positive: FIV_RE.test(bioRaw) || undefined,
        bonded_pair: BONDED_PAIR_RE.test(bioRaw) || undefined,
        good_to_know: verifiedHomeReqs,
        tldr_summary: parsed.tldr_summary,
      },
    };
  } catch (err) {
    console.warn(
      `[gemini] Fallback used for ${name}:`,
      err instanceof Error ? err.message : err
    );
    return heuristicFallback(bioRaw);
  }
}
