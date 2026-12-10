import type {
  MatchResult,
  PrototypeQuizAnswers,
  UiCat,
  UiEnergy,
  UiHouseholdValue,
  UiLivingValue,
  UiTlc,
  UiVibe,
} from "@/types/cat";

export interface QuizQuestionDef {
  id: keyof PrototypeQuizAnswers;
  title: string;
  subtitle: string;
  multi: boolean;
  options: Array<{
    value: string;
    label: string;
    desc?: string;
  }>;
}

export const QUIZ_QUESTIONS: QuizQuestionDef[] = [
  {
    id: "energy",
    title: "What kind of roommate energy do you want?",
    subtitle:
      "Think about how much day-to-day interaction feels natural to you.",
    multi: false,
    options: [
      {
        value: "velcro",
        label: "Velcro Shadow",
        desc: "Follows me room to room, chats often, and sleeps right on my lap.",
      },
      {
        value: "balanced",
        label: "Balanced Buddy",
        desc: "Up for evening playtime and cuddles, but happy doing their own thing too.",
      },
      {
        value: "chill",
        label: "Chill Roommate",
        desc: "Docile, independent, and politely asks for dinner and treats on their terms.",
      },
    ],
  },
  {
    id: "vibe",
    title: "What's your home vibe on a typical Tuesday?",
    subtitle:
      "Helps match noise comfort and how long your cat will be solo.",
    multi: false,
    options: [
      {
        value: "quiet",
        label: "Quiet Sanctuary",
        desc: "Calm, predictable routine with mostly adults at home.",
      },
      {
        value: "lively",
        label: "Lively Household",
        desc: "Regular visitors, family bustle, or upbeat weekend energy.",
      },
      {
        value: "busy",
        label: "Busy Worker Bee",
        desc: "Home is empty for 8–9 hours during standard office days.",
      },
    ],
  },
  {
    id: "household",
    title: "Who else lives at your place?",
    subtitle: "Select all that apply.",
    multi: true,
    options: [
      { value: "adults_only", label: "Just humans (adults / teens)" },
      { value: "kids", label: "Kids under 10" },
      { value: "cat", label: "Cat(s)" },
      { value: "dog", label: "Dog(s)" },
    ],
  },
  {
    id: "living",
    title: "What's your living setup?",
    subtitle:
      "Most Greater Sydney rescues require secure indoor environments.",
    multi: false,
    options: [
      {
        value: "indoor",
        label: "Strictly indoors",
        desc: "Apartment or house with screened windows and no outdoor roaming.",
      },
      {
        value: "catio",
        label: "House with secure catio / enclosed courtyard",
        desc: "Safe outdoor enclosure or sunroom access.",
      },
    ],
  },
  {
    id: "tlc",
    title: "How do you feel about extra TLC?",
    subtitle: "Shelters have wonderful cats across all comfort levels.",
    multi: false,
    options: [
      {
        value: "confident",
        label: "Confident starter cat",
        desc: "Easy-going cat ready to settle in quickly.",
      },
      {
        value: "shy",
        label: "Shy cat needing patience",
        desc: "Calm home willing to let a timid cat warm up slowly.",
      },
      {
        value: "medical",
        label: "Happy to manage simple daily meds/diet",
        desc: "Open to FIV+ or special care cats often overlooked.",
      },
    ],
  },
];

export function createBlankQuizAnswers(): PrototypeQuizAnswers {
  return {
    energy: null,
    vibe: null,
    household: [],
    living: null,
    tlc: null,
  };
}

export function cloneQuizAnswers(
  src: PrototypeQuizAnswers
): PrototypeQuizAnswers {
  return {
    energy: src.energy || null,
    vibe: src.vibe || null,
    household: Array.isArray(src.household) ? [...src.household] : [],
    living: src.living || null,
    tlc: src.tlc || null,
  };
}

export function isQuizStepValid(
  draft: PrototypeQuizAnswers,
  stepIndex: number
): boolean {
  const q = QUIZ_QUESTIONS[stepIndex];
  if (!q) return false;
  const val = draft[q.id];
  if (q.multi) {
    return Array.isArray(val) && val.length > 0;
  }
  return val !== null && val !== undefined;
}

export function computeMatch(
  cat: UiCat,
  ans: PrototypeQuizAnswers
): MatchResult {
  let score = 56;
  const reasons: string[] = [];
  const warnings: string[] = [];

  if (ans.energy) {
    if (cat.energy === ans.energy) {
      score += 18;
      const energyLabels: Record<UiEnergy, string> = {
        velcro: "Lap-loving Velcro Shadow",
        balanced: "Balanced Buddy energy",
        chill: "Chill Roommate independence",
      };
      reasons.push(energyLabels[ans.energy]);
    } else if (
      (ans.energy === "balanced" &&
        (cat.energy === "chill" || cat.energy === "velcro")) ||
      cat.energy === "balanced"
    ) {
      score += 9;
    }
  }

  if (ans.vibe) {
    if (cat.vibe.includes(ans.vibe)) {
      score += 12;
      const vibeLabels: Record<UiVibe, string> = {
        quiet: "Thrives in a quiet home",
        lively: "Great with lively households",
        busy: "Happy solo during work hours",
      };
      reasons.push(vibeLabels[ans.vibe]);
    } else if (ans.vibe === "busy") {
      score -= 10;
      warnings.push(
        "Prefers company during the day rather than long solo workdays."
      );
    }
  }

  const hh: UiHouseholdValue[] = ans.household || [];
  const hasKids = hh.includes("kids");
  const hasCat = hh.includes("cat");
  const hasDog = hh.includes("dog");
  const adultsOnly =
    hh.includes("adults_only") || (!hasKids && !hasCat && !hasDog);

  if (adultsOnly) {
    score += 6;
    reasons.push("Suits an adult/teen household");
  } else {
    if (hasKids) {
      if (cat.kidFriendly) {
        score += 5;
        reasons.push("Kid-friendly");
      } else {
        score -= 22;
        warnings.push(
          "Listed as best in an adult or teen household without young children."
        );
      }
    }
    if (hasCat) {
      if (cat.catFriendly) {
        score += 5;
        reasons.push("Cat-friendly");
      } else {
        score -= 22;
        warnings.push("Needs to be the only cat in the home.");
      }
    }
    if (hasDog) {
      if (cat.dogFriendly) {
        score += 5;
        reasons.push("Dog-friendly");
      } else {
        score -= 22;
        warnings.push("Best in a home without dogs.");
      }
    }
  }

  if (ans.living === ("indoor" as UiLivingValue)) {
    score += 5;
    reasons.push("Apartment / indoor-ready");
  } else if (ans.living === ("catio" as UiLivingValue)) {
    score += 5;
    if (!cat.indoorOnly) reasons.push("Enjoys secure catio access");
  }

  if (ans.tlc) {
    if (cat.tlcType === ans.tlc) {
      score += 8;
      if (ans.tlc === ("shy" as UiTlc))
        reasons.push("Matches your patience for a shy cat");
      if (ans.tlc === ("medical" as UiTlc))
        reasons.push("Matches your openness to special care");
    } else if (ans.tlc === "confident" && cat.tlcType !== "confident") {
      score -= 8;
      if (cat.tlcType === "shy")
        warnings.push(
          "Needs extra patience during the first week to warm up."
        );
      if (cat.tlcType === "medical")
        warnings.push("Has FIV+ indoor-only care guidelines.");
    }
  }

  score = Math.max(48, Math.min(99, score));
  return {
    score,
    reasons: reasons.slice(0, 3),
    warnings,
  };
}
