"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import { CatCard } from "@/components/CatCard";
import { CatDetailDrawer } from "@/components/CatDetailDrawer";
import { JitAvailabilityModal } from "@/components/JitAvailabilityModal";
import { MatchmakerQuizModal } from "@/components/MatchmakerQuizModal";
import { ShortlistDrawer } from "@/components/ShortlistDrawer";
import { computeMatch, createBlankQuizAnswers } from "@/lib/matchmaker";
import type {
  LifeStage,
  PrototypeQuizAnswers,
  UiCareCategory,
  UiCat,
  UiCoatLabel,
  UiEnergy,
  UiFeeCategory,
  UiHouseholdValue,
  UiLivingValue,
  UiRegionFilter,
  UiVibe,
} from "@/types/cat";

const REGION_NAMES: Record<string, string> = {
  radius15: "Within 15 km",
  radius30: "Within 30 km",
  "inner-west": "Inner West",
  "south-west": "South-West Sydney",
  "north-shore": "North Shore & Beaches",
  western: "Western Sydney",
};

const FEE_NAMES: Record<UiFeeCategory, string> = {
  waived: "Waived / Reduced Fee",
  under150: "Under $150",
  "150to250": "$150–$250",
  "250plus": "$250+",
};

const CARE_NAMES: Record<UiCareCategory, string> = {
  none: "No Special Needs",
  fiv: "FIV+ Friendly",
  bonded: "Bonded Pair",
};

const ENERGY_NAMES: Record<UiEnergy, string> = {
  velcro: "Velcro Shadow",
  balanced: "Balanced Buddy",
  chill: "Chill Roommate",
};

const VIBE_NAMES: Record<UiVibe, string> = {
  quiet: "Quiet Sanctuary",
  lively: "Lively Household",
  busy: "Busy Worker Bee",
};

const HOUSEHOLD_NAMES: Record<UiHouseholdValue, string> = {
  adults_only: "Adults / teens only",
  kids: "Kids under 10",
  cat: "Cat(s)",
  dog: "Dog(s)",
};

const LIVING_NAMES: Record<UiLivingValue, string> = {
  indoor: "Strictly indoors",
  catio: "Secure catio",
};

type SortOption = "recent" | "fee-asc" | "fee-desc" | "name-asc" | "match";

function getNumericFee(feeDisplay: string | null | undefined): number | null {
  if (!feeDisplay) return null;
  const trimmed = feeDisplay.trim();
  if (!trimmed) return null;
  const dollarMatch = trimmed.match(/\$\s*(\d+(?:\.\d+)?)/);
  if (dollarMatch) {
    const n = Number(dollarMatch[1]);
    return Number.isFinite(n) ? n : null;
  }
  if (/^(waived|free)\b/i.test(trimmed)) return 0;
  const numMatch = trimmed.match(/\b(\d+(?:\.\d+)?)\b/);
  if (numMatch) {
    const n = Number(numMatch[1]);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function PurrSyncDirectory({
  initialCats,
  freshnessLabel = "Last check unavailable",
}: {
  initialCats: UiCat[];
  freshnessLabel?: string;
}) {
  const [cats] = useState<UiCat[]>(initialCats);

  // Discrete filter state
  const [region, setRegion] = useState<UiRegionFilter>("all");
  const [lifeStage, setLifeStage] = useState<LifeStage | "all">("all");
  const [coat, setCoat] = useState<UiCoatLabel | "all">("all");
  const [fee, setFee] = useState<UiFeeCategory | "all">("all");
  const [care, setCare] = useState<UiCareCategory | "all">("all");
  const [includeGumtree, setIncludeGumtree] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<SortOption>("recent");

  // Shortlist state persisted in localStorage (starts at 0 when empty)
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});
  const [shortlistHydrated, setShortlistHydrated] = useState(false);
  const [shortlistOpen, setShortlistOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("purrsync_saved_cats");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          setSavedIds(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    } finally {
      setShortlistHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!shortlistHydrated) return;
    try {
      localStorage.setItem("purrsync_saved_cats", JSON.stringify(savedIds));
    } catch {
      // Ignore storage errors
    }
  }, [savedIds, shortlistHydrated]);

  // Detail drawer & JIT modal state
  const [activeDrawerCatId, setActiveDrawerCatId] = useState<string | null>(
    null
  );
  const [jitCatId, setJitCatId] = useState<string | null>(null);

  // Matchmaker Quiz & banner state
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizInitialStep, setQuizInitialStep] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<PrototypeQuizAnswers>(
    createBlankQuizAnswers
  );

  // Toast state
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }, []);

  // Escape key closes modals & drawers
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setJitCatId(null);
        setQuizOpen(false);
        setActiveDrawerCatId(null);
        setShortlistOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const totalGumtreeCount = useMemo(
    () => cats.filter((c) => c.sourceType === "gumtree").length,
    [cats]
  );

  const toggleSaveCat = useCallback(
    (catId: string) => {
      const cat = cats.find((c) => c.id === catId);
      if (!cat) return;
      setSavedIds((prev) => {
        const next = { ...prev };
        if (next[catId]) {
          delete next[catId];
          showToast(`Removed ${cat.name} from shortlist`);
        } else {
          next[catId] = true;
          showToast(`Saved ${cat.name} to your shortlist`);
        }
        return next;
      });
    },
    [cats, showToast]
  );

  const resetAllFilters = useCallback(() => {
    setRegion("all");
    setLifeStage("all");
    setCoat("all");
    setFee("all");
    setCare("all");
    setIncludeGumtree(true);
  }, []);

  const filteredCats = useMemo(() => {
    const list = cats.filter((cat) => {
      if (!includeGumtree && cat.sourceType === "gumtree") return false;

      if (region !== "all") {
        if (region === "radius15") {
          if (cat.distanceKm > 15) return false;
        } else if (region === "radius30") {
          if (cat.distanceKm > 30) return false;
        } else if (cat.region !== region) {
          return false;
        }
      }

      if (lifeStage !== "all" && cat.lifeStage !== lifeStage) return false;
      if (coat !== "all" && cat.coat !== coat) return false;
      if (fee !== "all" && cat.feeCategory !== fee) return false;
      if (care !== "all" && cat.careCategory !== care) return false;
      return true;
    });

    const effectiveSort: SortOption =
      sortBy === "match" && !quizCompleted ? "recent" : sortBy;

    return [...list].sort((a, b) => {
      if (effectiveSort === "match") {
        return (
          computeMatch(b, quizAnswers).score -
          computeMatch(a, quizAnswers).score
        );
      }

      if (effectiveSort === "fee-asc" || effectiveSort === "fee-desc") {
        const feeA = getNumericFee(a.feeDisplay);
        const feeB = getNumericFee(b.feeDisplay);
        if (feeA === null && feeB === null) {
          return a.verifiedMinsAgo - b.verifiedMinsAgo;
        }
        if (feeA === null) return 1;
        if (feeB === null) return -1;
        if (feeA !== feeB) {
          return effectiveSort === "fee-asc" ? feeA - feeB : feeB - feeA;
        }
        return a.verifiedMinsAgo - b.verifiedMinsAgo;
      }

      if (effectiveSort === "name-asc") {
        const cmp = a.name.localeCompare(b.name, "en-AU", {
          sensitivity: "base",
        });
        if (cmp !== 0) return cmp;
        return a.verifiedMinsAgo - b.verifiedMinsAgo;
      }

      return a.verifiedMinsAgo - b.verifiedMinsAgo;
    });
  }, [
    cats,
    includeGumtree,
    region,
    lifeStage,
    coat,
    fee,
    care,
    sortBy,
    quizCompleted,
    quizAnswers,
  ]);

  const activeFilterChips = useMemo(() => {
    const chips: Array<{ key: string; label: string }> = [];
    if (region !== "all")
      chips.push({ key: "region", label: REGION_NAMES[region] || region });
    if (lifeStage !== "all")
      chips.push({ key: "lifeStage", label: lifeStage });
    if (coat !== "all") chips.push({ key: "coat", label: coat });
    if (fee !== "all")
      chips.push({ key: "fee", label: FEE_NAMES[fee] || fee });
    if (care !== "all")
      chips.push({ key: "care", label: CARE_NAMES[care] || care });
    if (!includeGumtree)
      chips.push({ key: "includeGumtree", label: "Accredited Shelters Only" });
    return chips;
  }, [region, lifeStage, coat, fee, care, includeGumtree]);

  const removeFilterChip = (key: string) => {
    if (key === "region") setRegion("all");
    if (key === "lifeStage") setLifeStage("all");
    if (key === "coat") setCoat("all");
    if (key === "fee") setFee("all");
    if (key === "care") setCare("all");
    if (key === "includeGumtree") setIncludeGumtree(true);
  };

  const activeQuizSummaryChips = useMemo(() => {
    if (!quizCompleted) return [];
    const chips: Array<{ step: number; text: string }> = [];
    if (quizAnswers.energy)
      chips.push({ step: 0, text: ENERGY_NAMES[quizAnswers.energy] });
    if (quizAnswers.vibe)
      chips.push({ step: 1, text: VIBE_NAMES[quizAnswers.vibe] });
    if (quizAnswers.household && quizAnswers.household.length > 0) {
      const hhText = quizAnswers.household
        .map((h) => HOUSEHOLD_NAMES[h] || h)
        .join(" + ");
      chips.push({ step: 2, text: hhText });
    }
    if (quizAnswers.living)
      chips.push({ step: 3, text: LIVING_NAMES[quizAnswers.living] });
    return chips;
  }, [quizCompleted, quizAnswers]);

  const shelterCount = filteredCats.filter(
    (c) => c.sourceType === "shelter"
  ).length;
  const gumtreeCount = filteredCats.filter(
    (c) => c.sourceType === "gumtree"
  ).length;

  const savedCount = Object.keys(savedIds).length;
  const savedCatsList = useMemo(
    () => cats.filter((c) => Boolean(savedIds[c.id])),
    [cats, savedIds]
  );

  const activeDrawerCat = useMemo(
    () => cats.find((c) => c.id === activeDrawerCatId) || null,
    [cats, activeDrawerCatId]
  );

  const jitCat = useMemo(
    () => cats.find((c) => c.id === jitCatId) || null,
    [cats, jitCatId]
  );

  const openQuizAtStep = (stepIndex: number) => {
    setQuizInitialStep(stepIndex);
    setQuizOpen(true);
  };

  return (
    <>
      {/* ==================== TOP BAR ==================== */}
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-almond">
        <div className="max-w-7xl mx-auto min-h-[68px] px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 sm:gap-3">
          {/* Wordmark */}
          <button
            type="button"
            onClick={resetAllFilters}
            className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none cursor-pointer text-left min-w-0 min-h-[44px] shrink-0"
          >
            <BrandMark className="w-9 h-9 sm:w-10 sm:h-10" />
            <div className="flex items-baseline gap-1.5 sm:gap-2">
              <span className="font-serif text-lg sm:text-2xl font-medium tracking-tight text-espresso">
                PurrSync
              </span>
              <span className="inline-block text-[9px] sm:text-[11px] font-medium uppercase tracking-widest text-slatewarm bg-sand px-1.5 sm:px-2 py-0.5 rounded-full">
                Sydney
              </span>
            </div>
          </button>

          {/* Right Actions */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <Link
              href="/about"
              className="inline-flex items-center text-xs sm:text-sm font-medium text-slatewarm hover:text-espresso px-2 sm:px-3.5 py-2 min-h-[44px] rounded-full hover:bg-sand transition-colors whitespace-nowrap"
            >
              About
            </Link>

            <button
              type="button"
              onClick={() => setShortlistOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 bg-surface hover:bg-sand border border-almond text-espresso text-xs sm:text-sm font-medium px-2.5 sm:px-4 py-2 min-h-[44px] rounded-full transition-colors cursor-pointer tabular-nums whitespace-nowrap"
            >
              <svg
                className={`w-4 h-4 ${
                  savedCount > 0 ? "text-terracotta fill-terracotta" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
              <span>Saved ({savedCount})</span>
            </button>
          </div>
        </div>

        {/* Dedicated Location & Matchmaker Quiz Strip */}
        <div className="border-t border-almond/80 bg-cream/95">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 sm:py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <label
                htmlFor="regionSelect"
                className="text-[11px] font-semibold uppercase tracking-wider text-slatewarm shrink-0"
              >
                Location
              </label>
              <div className="flex-1 sm:flex-initial sm:w-80 min-w-0 flex items-center bg-surface border border-almond hover:border-slatewarm/50 rounded-full px-3.5 py-2 min-h-[44px] transition-colors">
                <svg
                  className="w-4 h-4 text-terracotta shrink-0 mr-2"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                    clipRule="evenodd"
                  />
                </svg>
                <select
                  id="regionSelect"
                  value={region}
                  onChange={(e) =>
                    setRegion(e.target.value as UiRegionFilter)
                  }
                  className="w-full bg-transparent text-sm font-medium text-espresso focus:outline-none cursor-pointer pr-1"
                >
                  <option value="all">Greater Sydney · All</option>
                  <option value="radius15">Within 15 km of CBD</option>
                  <option value="radius30">Within 30 km of CBD</option>
                  <option value="inner-west">Inner West</option>
                  <option value="south-west">South-West Sydney</option>
                  <option value="north-shore">North Shore &amp; Beaches</option>
                  <option value="western">Western Sydney</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openQuizAtStep(0)}
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium px-5 py-2.5 min-h-[44px] rounded-full transition-colors cursor-pointer whitespace-nowrap"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                />
              </svg>
              <span>Matchmaker Quiz</span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-medium tracking-tight text-espresso">
              Adoptable cats across Greater Sydney
            </h1>
            <p className="text-sm text-slatewarm mt-1">
              Every eligible meow in Greater Sydney, gathered from RSPCA NSW,
              Cat Protection Society of NSW, Blacktown Animal Rehoming Centre
              (BARC), and local Sydney shelters.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-sage bg-sage-light/70 border border-sage-border px-3 py-1.5 rounded-full self-start md:self-auto tabular-nums whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-sage live-dot" />
            <span>
              {freshnessLabel === "Last check unavailable"
                ? "Last check unavailable"
                : `Updated ${freshnessLabel}`}
            </span>
          </div>
        </div>

        {/* Optional Matchmaker Invitation Banner */}
        {!quizCompleted && !bannerDismissed && (
          <div className="mb-6 bg-surface border border-almond rounded-2xl p-4 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="w-9 h-9 rounded-full bg-terracotta-light text-terracotta flex items-center justify-center shrink-0">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
                  />
                </svg>
              </div>
              <p className="text-sm text-espresso">
                <span className="font-medium">
                  Not sure who suits your home?
                </span>
                <span className="text-slatewarm">
                  {" "}
                  Answer 5 quick lifestyle questions to rank your best feline
                  roommates.
                </span>
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openQuizAtStep(0)}
                className="text-xs sm:text-sm font-medium text-terracotta hover:text-terracotta-dark px-3 py-1.5 rounded-full hover:bg-terracotta-light/60 transition-colors cursor-pointer"
              >
                Take 45s quiz &rarr;
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss quiz banner"
                className="p-1.5 text-slatewarm hover:text-espresso rounded-full hover:bg-sand transition-colors cursor-pointer"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}

        {/* Active Quiz Match Summary Bar */}
        {quizCompleted && (
          <div className="mb-6 bg-sage-light/65 border border-sage-border rounded-2xl p-4 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-sage mr-1">
                <svg
                  className="w-3.5 h-3.5"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Ranked for your home:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {activeQuizSummaryChips.map((chip) => (
                  <button
                    key={`${chip.step}-${chip.text}`}
                    type="button"
                    onClick={() => openQuizAtStep(chip.step)}
                    className="text-xs font-medium bg-surface hover:bg-cream text-espresso border border-sage-border px-2.5 py-1 rounded-full transition-colors cursor-pointer"
                  >
                    {chip.text}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => openQuizAtStep(0)}
                className="text-xs font-medium text-espresso underline underline-offset-4 hover:text-terracotta cursor-pointer"
              >
                Edit preferences
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuizCompleted(false);
                  setQuizAnswers(createBlankQuizAnswers());
                  setBannerDismissed(false);
                  setSortBy((prev) => (prev === "match" ? "recent" : prev));
                }}
                className="text-xs font-medium text-slatewarm hover:text-espresso cursor-pointer"
              >
                Clear quiz
              </button>
            </div>
          </div>
        )}

        {/* Discrete Filter Bar (Zero Sliders + Community Rehomes Toggle) */}
        <section aria-label="Filter cats" className="mb-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Life Stage */}
            <div className="inline-flex items-center bg-surface border border-almond rounded-full px-3 py-1.5">
              <label
                htmlFor="lifeStageSelect"
                className="text-[11px] font-medium uppercase tracking-wider text-slatewarm mr-2"
              >
                Life Stage
              </label>
              <select
                id="lifeStageSelect"
                value={lifeStage}
                onChange={(e) =>
                  setLifeStage(e.target.value as LifeStage | "all")
                }
                className="bg-transparent text-xs font-medium text-espresso focus:outline-none cursor-pointer"
              >
                <option value="all">All Ages</option>
                <option value="Kitten">Kitten (&lt;1 yr)</option>
                <option value="Juvenile">Juvenile (1–2 yrs)</option>
                <option value="Adult">Adult (2–7 yrs)</option>
                <option value="Senior">Senior (8+ yrs)</option>
              </select>
            </div>

            {/* Coat Length */}
            <div className="inline-flex items-center bg-surface border border-almond rounded-full px-3 py-1.5">
              <label
                htmlFor="coatSelect"
                className="text-[11px] font-medium uppercase tracking-wider text-slatewarm mr-2"
              >
                Coat
              </label>
              <select
                id="coatSelect"
                value={coat}
                onChange={(e) =>
                  setCoat(e.target.value as UiCoatLabel | "all")
                }
                className="bg-transparent text-xs font-medium text-espresso focus:outline-none cursor-pointer"
              >
                <option value="all">All Coats</option>
                <option value="Short Hair">Short Hair</option>
                <option value="Medium Hair">Medium Hair</option>
                <option value="Long Hair">Long Hair</option>
              </select>
            </div>

            {/* Adoption Fee */}
            <div className="inline-flex items-center bg-surface border border-almond rounded-full px-3 py-1.5 tabular-nums">
              <label
                htmlFor="feeSelect"
                className="text-[11px] font-medium uppercase tracking-wider text-slatewarm mr-2"
              >
                Fee
              </label>
              <select
                id="feeSelect"
                value={fee}
                onChange={(e) =>
                  setFee(e.target.value as UiFeeCategory | "all")
                }
                className="bg-transparent text-xs font-medium text-espresso focus:outline-none cursor-pointer"
              >
                <option value="all">Any Fee</option>
                <option value="waived">Waived / Reduced</option>
                <option value="under150">Under $150</option>
                <option value="150to250">$150–$250</option>
                <option value="250plus">$250+</option>
              </select>
            </div>

            {/* Care Needs */}
            <div className="inline-flex items-center bg-surface border border-almond rounded-full px-3 py-1.5">
              <label
                htmlFor="careSelect"
                className="text-[11px] font-medium uppercase tracking-wider text-slatewarm mr-2"
              >
                Care
              </label>
              <select
                id="careSelect"
                value={care}
                onChange={(e) =>
                  setCare(e.target.value as UiCareCategory | "all")
                }
                className="bg-transparent text-xs font-medium text-espresso focus:outline-none cursor-pointer"
              >
                <option value="all">All Care Needs</option>
                <option value="none">No Special Needs</option>
                <option value="fiv">FIV+ Friendly</option>
                <option value="bonded">Bonded Pair</option>
              </select>
            </div>

            {/* Reset Button */}
            {activeFilterChips.length > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="text-xs font-medium text-terracotta hover:text-terracotta-dark px-3 py-1.5 rounded-full hover:bg-terracotta-light/60 transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Active Filter Chips Strip */}
          {activeFilterChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {activeFilterChips.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => removeFilterChip(c.key)}
                  className="inline-flex items-center gap-1.5 bg-sand hover:bg-almond text-espresso text-xs font-medium px-3 py-1 rounded-full transition-colors cursor-pointer"
                >
                  <span>{c.label}</span>
                  <span className="text-slatewarm" aria-hidden="true">
                    &times;
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Result Count & Sort Control */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs text-slatewarm pt-1">
            <p className="tabular-nums">
              {includeGumtree && gumtreeCount > 0
                ? `Showing ${filteredCats.length} adoptable cat${
                    filteredCats.length === 1 ? "" : "s"
                  } (${shelterCount} shelter/rescue · ${gumtreeCount} community rehome${
                    gumtreeCount === 1 ? "" : "s"
                  })`
                : `Showing ${filteredCats.length} adoptable cat${
                    filteredCats.length === 1 ? "" : "s"
                  } across Greater Sydney`}
            </p>
            <div className="inline-flex items-center self-start sm:self-auto bg-surface border border-almond hover:border-slatewarm/50 rounded-full px-3 py-1.5 min-h-[44px] sm:min-h-[36px] transition-colors max-w-full">
              <label
                htmlFor="sortSelect"
                className="text-[11px] font-medium uppercase tracking-wider text-slatewarm mr-2 whitespace-nowrap shrink-0"
              >
                Sort by
              </label>
              <select
                id="sortSelect"
                value={sortBy === "match" && !quizCompleted ? "recent" : sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className={`bg-transparent text-xs font-medium focus:outline-none cursor-pointer pr-1 ${
                  sortBy === "match" && quizCompleted
                    ? "text-sage"
                    : "text-espresso"
                }`}
              >
                {quizCompleted && (
                  <option value="match">Best Matchmaker compatibility</option>
                )}
                <option value="recent">Recently verified</option>
                <option value="fee-asc">Lowest fee first</option>
                <option value="fee-desc">Highest fee first</option>
                <option value="name-asc">Name (A–Z)</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3-Column Cat Grid */}
        <section aria-label="Adoptable cats directory">
          {filteredCats.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCats.map((cat) => (
                <CatCard
                  key={cat.id}
                  cat={cat}
                  isSaved={Boolean(savedIds[cat.id])}
                  match={
                    quizCompleted ? computeMatch(cat, quizAnswers) : null
                  }
                  onOpen={setActiveDrawerCatId}
                  onToggleSave={toggleSaveCat}
                />
              ))}
            </div>
          ) : (
            <div className="bg-surface border border-almond rounded-3xl p-12 text-center max-w-lg mx-auto my-8">
              <h2 className="font-serif text-xl font-medium text-espresso mb-2">
                No kitties match those exact filters
              </h2>
              <p className="text-sm text-slatewarm mb-5">
                Try broadening your Greater Sydney location or resetting a
                filter to see all available cats.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium px-5 py-2.5 rounded-full transition-colors cursor-pointer"
              >
                Show all Sydney cats
              </button>
            </div>
          )}
        </section>
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-almond bg-surface/60 py-8 px-4 sm:px-6 lg:px-8 text-xs text-slatewarm">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <span className="font-serif text-sm font-medium text-espresso">
              PurrSync Sydney
            </span>{" "}
            · Helping Greater Sydney humans meet their future feline overlords.
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/about"
              className="font-medium text-espresso hover:text-terracotta transition-colors"
            >
              About
            </Link>
            <span>·</span>
            <span>Direct to shelters, no fees</span>
            <span>·</span>
            <span>RSPCA NSW · CPS NSW · BARC</span>
            <span>·</span>
            <span>Live availability checks</span>
          </div>
        </div>
      </footer>

      {/* ==================== SLIDE-OVER CAT DETAIL DRAWER ==================== */}
      <CatDetailDrawer
        cat={activeDrawerCat}
        isSaved={
          activeDrawerCat ? Boolean(savedIds[activeDrawerCat.id]) : false
        }
        match={
          activeDrawerCat && quizCompleted
            ? computeMatch(activeDrawerCat, quizAnswers)
            : null
        }
        onClose={() => setActiveDrawerCatId(null)}
        onToggleSave={toggleSaveCat}
        onApply={(catId) => setJitCatId(catId)}
        onFlagAdopted={() =>
          showToast("Flagged for immediate re-verification — thank you!")
        }
      />

      {/* ==================== SLIDE-OVER SAVED SHORTLIST DRAWER ==================== */}
      <ShortlistDrawer
        isOpen={shortlistOpen}
        savedCats={savedCatsList}
        onClose={() => setShortlistOpen(false)}
        onSelectCat={setActiveDrawerCatId}
        onRemoveCat={toggleSaveCat}
      />

      {/* ==================== 5-QUESTION CAT MATCHMAKER MODAL ==================== */}
      <MatchmakerQuizModal
        isOpen={quizOpen}
        initialStep={quizInitialStep}
        quizCompleted={quizCompleted}
        savedAnswers={quizAnswers}
        onClose={() => setQuizOpen(false)}
        onComplete={(answers) => {
          setQuizAnswers(answers);
          setQuizCompleted(true);
          setSortBy("match");
          setQuizOpen(false);
          showToast("Ranked all Greater Sydney cats for your home");
        }}
        onToast={showToast}
      />

      {/* ==================== JUST-IN-TIME (JIT) AVAILABILITY MODAL ==================== */}
      <JitAvailabilityModal
        cat={jitCat}
        allCats={cats}
        onClose={() => setJitCatId(null)}
        onSelectAlternative={(altId) => {
          setJitCatId(null);
          setActiveDrawerCatId(altId);
        }}
      />

      {/* ==================== TOAST NOTIFICATION ==================== */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-espresso text-cream text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 pointer-events-none">
          <span className="w-2 h-2 rounded-full bg-terracotta" />
          <span>{toastMsg}</span>
        </div>
      )}
    </>
  );
}
