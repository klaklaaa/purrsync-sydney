import type {
  Cat,
  FilterState,
  QuizAnswers,
  ScoredCat,
} from "@/types/cat";

export const DEFAULT_FILTERS: FilterState = {
  region: "all",
  lifeStage: "all",
  coat: "all",
  feeBracket: "all",
  specialCare: "all",
  includeGumtree: false,
  searchQuery: "",
};

export function filterCats(cats: Cat[], filters: FilterState): Cat[] {
  return cats.filter((cat) => {
    if (cat.status !== "available") return false;

    if (!filters.includeGumtree && cat.source_platform === "gumtree") {
      return false;
    }

    if (filters.region !== "all" && cat.region !== filters.region) {
      return false;
    }

    if (filters.lifeStage !== "all" && cat.life_stage !== filters.lifeStage) {
      return false;
    }

    if (filters.coat !== "all" && cat.coat !== filters.coat) {
      return false;
    }

    if (filters.feeBracket !== "all") {
      if (filters.feeBracket === "under_100" && cat.fee_aud >= 100) return false;
      if (
        filters.feeBracket === "100_200" &&
        (cat.fee_aud < 100 || cat.fee_aud > 200)
      ) {
        return false;
      }
      if (
        filters.feeBracket === "200_350" &&
        (cat.fee_aud <= 200 || cat.fee_aud > 350)
      ) {
        return false;
      }
      if (filters.feeBracket === "350_plus" && cat.fee_aud <= 350) return false;
    }

    if (filters.specialCare !== "all") {
      if (
        filters.specialCare === "special_needs" &&
        cat.traits_json.tlc_level !== "special_needs" &&
        !cat.traits_json.fiv_positive
      ) {
        return false;
      }
      if (
        filters.specialCare === "bonded_pair" &&
        !cat.traits_json.bonded_pair
      ) {
        return false;
      }
      if (
        filters.specialCare === "indoor_only" &&
        !cat.traits_json.indoor_only
      ) {
        return false;
      }
    }

    if (filters.searchQuery.trim().length > 0) {
      const q = filters.searchQuery.toLowerCase().trim();
      const haystack = [
        cat.name,
        cat.suburb,
        cat.region,
        cat.breed,
        cat.archetype,
        cat.quirk,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function isQuizComplete(answers: QuizAnswers): boolean {
  return (
    answers.dailyEnergy !== null &&
    answers.affectionStyle !== null &&
    answers.household.length > 0 &&
    answers.homeSetting !== null &&
    answers.careReadiness !== null
  );
}

export function scoreCatsForQuiz(cats: Cat[], answers: QuizAnswers): ScoredCat[] {
  return cats
    .map((cat) => {
      let score = 50; // Neutral baseline
      const chips: string[] = [];
      const t = cat.traits_json;

      // 1. Daily energy & play
      if (answers.dailyEnergy === "low_chill") {
        if (t.energy === "low") {
          score += 12;
          chips.push("Low-key energy");
        } else if (t.energy === "high") {
          score -= 10;
        }
      } else if (answers.dailyEnergy === "moderate_play") {
        if (t.energy === "moderate") {
          score += 12;
          chips.push("Balanced energy");
        } else {
          score += 4;
        }
      } else if (answers.dailyEnergy === "high_spirited") {
        if (t.energy === "high" || t.vibe === "playful") {
          score += 14;
          chips.push("Playful energy");
        }
      }

      // 2. Affection & social vibe
      if (answers.affectionStyle === "velcro_lap" && t.vibe === "velcro") {
        score += 12;
        chips.push("Velcro lap-cat");
      } else if (
        answers.affectionStyle === "gentle_companion" &&
        (t.vibe === "calm" || t.vibe === "velcro")
      ) {
        score += 10;
        chips.push("Gentle companion");
      } else if (
        answers.affectionStyle === "playful_entertainer" &&
        (t.vibe === "playful" || t.energy === "high")
      ) {
        score += 12;
        chips.push("Playful spirit");
      } else if (
        answers.affectionStyle === "independent_roommate" &&
        t.vibe === "independent"
      ) {
        score += 12;
        chips.push("Independent soul");
      }

      // 3. Household members (multi-select pluralised)
      if (answers.household.includes("Kids under 10")) {
        if (t.kid_friendly) {
          score += 15;
          chips.push("Kid-friendly");
        } else {
          score -= 25;
        }
      }
      if (answers.household.includes("Cat(s)")) {
        if (t.cat_friendly) {
          score += 12;
          chips.push("Cat-friendly");
        } else {
          score -= 22;
        }
      }
      if (answers.household.includes("Dog(s)")) {
        if (t.dog_friendly) {
          score += 12;
          chips.push("Dog-friendly");
        } else {
          score -= 22;
        }
      }
      if (
        answers.household.length === 1 &&
        answers.household[0] === "Just humans (adults / teens)"
      ) {
        score += 8;
        if (!t.kid_friendly && !t.cat_friendly && !t.dog_friendly) {
          score += 8;
          chips.push("Thrives solo");
        }
      }

      // 4. Sydney home setup
      if (answers.homeSetting === "apartment") {
        if (t.indoor_only) {
          score += 10;
          chips.push("Indoor-suited");
        }
        if (t.energy === "low" || t.energy === "moderate") {
          score += 4;
        }
      } else if (answers.homeSetting === "quiet_retreat") {
        if (t.vibe === "calm" || t.tlc_level === "extra_patience") {
          score += 10;
          chips.push("Calm sanctuary");
        }
      } else if (answers.homeSetting === "house_enclosed") {
        score += 6;
      }

      // 5. Care & medical comfort
      if (answers.careReadiness === "special_care_ready") {
        if (t.tlc_level === "special_needs" || t.fiv_positive) {
          score += 12;
          chips.push("Special-care match");
        }
      } else if (answers.careReadiness === "patient_shy") {
        if (t.tlc_level === "extra_patience") {
          score += 10;
          chips.push("Patient home");
        }
      } else if (answers.careReadiness === "standard") {
        if (t.tlc_level === "special_needs") {
          score -= 15;
        } else {
          score += 5;
        }
      }

      const clamped = Math.max(15, Math.min(99, Math.round(score)));
      return {
        cat,
        matchScore: clamped,
        matchChips: chips.slice(0, 3),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}
