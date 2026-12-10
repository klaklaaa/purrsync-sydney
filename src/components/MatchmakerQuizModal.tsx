"use client";

import { useEffect, useState } from "react";
import { Check, RotateCcw, Sparkles, X } from "lucide-react";
import type {
  AffectionStyle,
  CareReadiness,
  DailyEnergy,
  HomeSetting,
  HouseholdMember,
  QuizAnswers,
} from "@/types/cat";

export const BLANK_QUIZ_ANSWERS: QuizAnswers = {
  dailyEnergy: null,
  affectionStyle: null,
  household: [],
  homeSetting: null,
  careReadiness: null,
};

const DAILY_ENERGY_OPTIONS: Array<{
  id: DailyEnergy;
  emoji: string;
  title: string;
  sub: string;
}> = [
  {
    id: "low_chill",
    emoji: "☀️",
    title: "Low-key & sunbeam-chill",
    sub: "Long naps, gentle chin scratches, and slow quiet evenings",
  },
  {
    id: "moderate_play",
    emoji: "🪶",
    title: "Balanced play & lounge",
    sub: "A daily feather-wand burst followed by relaxed sofa company",
  },
  {
    id: "high_spirited",
    emoji: "⚡",
    title: "High-spirited & playful",
    sub: "Curious zoomies, puzzle feeders, and interactive games",
  },
];

const AFFECTION_OPTIONS: Array<{
  id: AffectionStyle;
  emoji: string;
  title: string;
  sub: string;
}> = [
  {
    id: "velcro_lap",
    emoji: "🧡",
    title: "Velcro lap-cat",
    sub: "Follows you room to room and curls up right beside you",
  },
  {
    id: "gentle_companion",
    emoji: "🌿",
    title: "Gentle companion",
    sub: "Soft purrs, calm presence, and affectionate check-ins",
  },
  {
    id: "playful_entertainer",
    emoji: "🎾",
    title: "Playful entertainer",
    sub: "Chatty, inquisitive, and always ready to show off a toy",
  },
  {
    id: "independent_roommate",
    emoji: "🌙",
    title: "Independent roommate",
    sub: "Self-contained soul who shows love on their own terms",
  },
];

const HOUSEHOLD_OPTIONS: Array<{
  id: HouseholdMember;
  emoji: string;
  title: HouseholdMember;
  sub: string;
}> = [
  {
    id: "Just humans (adults / teens)",
    emoji: "🧑",
    title: "Just humans (adults / teens)",
    sub: "Calm adult or teen household with no young children or pets",
  },
  {
    id: "Kids under 10",
    emoji: "🧸",
    title: "Kids under 10",
    sub: "Younger children at home — matches gentle, kid-socialised cats",
  },
  {
    id: "Cat(s)",
    emoji: "🐈",
    title: "Cat(s)",
    sub: "Resident feline(s) — matches social, cat-friendly companions",
  },
  {
    id: "Dog(s)",
    emoji: "🐕",
    title: "Dog(s)",
    sub: "Resident dog(s) — matches confident, dog-savvy cats",
  },
];

const HOME_SETUP_OPTIONS: Array<{
  id: HomeSetting;
  emoji: string;
  title: string;
  sub: string;
}> = [
  {
    id: "apartment",
    emoji: "🏢",
    title: "Apartment or unit (indoor-only)",
    sub: "Secure windows and sunny sills suited to dedicated indoor living",
  },
  {
    id: "house_enclosed",
    emoji: "🏡",
    title: "House with enclosed courtyard or catio",
    sub: "Extra room to explore with safe, contained outdoor access",
  },
  {
    id: "quiet_retreat",
    emoji: "🛋️",
    title: "Quiet, low-foot-traffic sanctuary",
    sub: "Peaceful retreat ideal for shy cats or dignified seniors",
  },
];

const CARE_OPTIONS: Array<{
  id: CareReadiness;
  emoji: string;
  title: string;
  sub: string;
}> = [
  {
    id: "standard",
    emoji: "✨",
    title: "Standard, move-in-ready care",
    sub: "Healthy, confident cats ready to settle straight into routine",
  },
  {
    id: "patient_shy",
    emoji: "🕊️",
    title: "Extra patience for a shy soul",
    sub: "Happy to give a timid rescue a few quiet weeks to blossom",
  },
  {
    id: "special_care_ready",
    emoji: "💚",
    title: "Open to FIV+ or special medical care",
    sub: "Comfortable with ongoing vet guidance or gentle seniors",
  },
];

interface OptionCardProps {
  emoji: string;
  title: string;
  sub: string;
  selected: boolean;
  onClick: () => void;
}

function RichOptionCard({
  emoji,
  title,
  sub,
  selected,
  onClick,
}: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3.5 rounded-xl border bg-white p-4 text-left transition ${
        selected
          ? "border-[#C86D51] ring-1 ring-[#C86D51] shadow-[0_2px_8px_rgba(200,109,81,0.08)]"
          : "border-[#EAE4DC] hover:border-[#C86D51]/50"
      }`}
    >
      <span
        aria-hidden="true"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-lg ${
          selected
            ? "border-[#C86D51]/30 bg-[#FAF8F5]"
            : "border-[#EAE4DC] bg-[#FAF8F5]"
        }`}
      >
        {emoji}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-[#231F20]">{title}</span>
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
              selected
                ? "border-[#C86D51] bg-[#C86D51] text-white"
                : "border-[#EAE4DC] bg-white text-transparent"
            }`}
          >
            <Check className="h-3 w-3" />
          </span>
        </div>
        <p className="mt-0.5 text-xs leading-relaxed text-[#6E655F]">{sub}</p>
      </div>
    </button>
  );
}

interface MatchmakerQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (answers: QuizAnswers) => void;
  onResetRanking?: () => void;
}

export function MatchmakerQuizModal({
  isOpen,
  onClose,
  onComplete,
  onResetRanking,
}: MatchmakerQuizModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(BLANK_QUIZ_ANSWERS);

  // Every fresh quiz starts completely blank on all 5 questions
  useEffect(() => {
    if (isOpen) {
      setStep(0);
      setAnswers(BLANK_QUIZ_ANSWERS);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleHousehold = (member: HouseholdMember) => {
    setAnswers((prev) => {
      const exists = prev.household.includes(member);
      if (exists) {
        return {
          ...prev,
          household: prev.household.filter((m) => m !== member),
        };
      }
      if (member === "Just humans (adults / teens)") {
        return { ...prev, household: ["Just humans (adults / teens)"] };
      }
      return {
        ...prev,
        household: [
          ...prev.household.filter(
            (m) => m !== "Just humans (adults / teens)"
          ),
          member,
        ],
      };
    });
  };

  const handleClearAndStartFresh = () => {
    setStep(0);
    setAnswers(BLANK_QUIZ_ANSWERS);
    onResetRanking?.();
  };

  const canProceed =
    (step === 0 && answers.dailyEnergy !== null) ||
    (step === 1 && answers.affectionStyle !== null) ||
    (step === 2 && answers.household.length > 0) ||
    (step === 3 && answers.homeSetting !== null) ||
    (step === 4 && answers.careReadiness !== null);

  const handleFinish = () => {
    if (!canProceed) return;
    onComplete(answers);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F20]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-6 shadow-xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="tabular-nums inline-flex items-center gap-1.5 rounded-full bg-[#EEF4F1] px-3 py-1 text-xs font-semibold text-[#3D6B58]">
              <Sparkles className="h-3.5 w-3.5" />
              Question {step + 1} of 5
            </span>
            <h2
              id="quiz-title"
              className="mt-3 font-editorial text-2xl font-semibold text-[#231F20]"
            >
              Find Your Feline Roommate
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            className="rounded-lg p-1.5 text-[#6E655F] hover:bg-white hover:text-[#231F20]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Progress bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE4DC]">
          <div
            className="h-full bg-[#C86D51] transition-all duration-300"
            style={{ width: `${((step + 1) / 5) * 100}%` }}
          />
        </div>

        {/* Question Body */}
        <div className="mt-6 min-h-[290px]">
          {step === 0 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What daily energy & play rhythm fits your home?
              </h3>
              <p className="mt-1 text-xs text-[#6E655F]">
                Choose one option to continue.
              </p>
              <div className="mt-4 space-y-2.5">
                {DAILY_ENERGY_OPTIONS.map((opt) => (
                  <RichOptionCard
                    key={opt.id}
                    emoji={opt.emoji}
                    title={opt.title}
                    sub={opt.sub}
                    selected={answers.dailyEnergy === opt.id}
                    onClick={() =>
                      setAnswers({ ...answers, dailyEnergy: opt.id })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What affection & social vibe are you hoping for?
              </h3>
              <p className="mt-1 text-xs text-[#6E655F]">
                Choose the personality style you connect with most.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {AFFECTION_OPTIONS.map((opt) => (
                  <RichOptionCard
                    key={opt.id}
                    emoji={opt.emoji}
                    title={opt.title}
                    sub={opt.sub}
                    selected={answers.affectionStyle === opt.id}
                    onClick={() =>
                      setAnswers({ ...answers, affectionStyle: opt.id })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                Who shares your Sydney home?
              </h3>
              <p className="mt-1 text-xs text-[#6E655F]">
                Select all that apply — helps us rank kid-, cat-, and dog-friendly matches.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {HOUSEHOLD_OPTIONS.map((opt) => (
                  <RichOptionCard
                    key={opt.id}
                    emoji={opt.emoji}
                    title={opt.title}
                    sub={opt.sub}
                    selected={answers.household.includes(opt.id)}
                    onClick={() => toggleHousehold(opt.id)}
                  />
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What does your Sydney home setup look like?
              </h3>
              <p className="mt-1 text-xs text-[#6E655F]">
                Choose the option closest to your living space.
              </p>
              <div className="mt-4 space-y-2.5">
                {HOME_SETUP_OPTIONS.map((opt) => (
                  <RichOptionCard
                    key={opt.id}
                    emoji={opt.emoji}
                    title={opt.title}
                    sub={opt.sub}
                    selected={answers.homeSetting === opt.id}
                    onClick={() =>
                      setAnswers({ ...answers, homeSetting: opt.id })
                    }
                  />
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What level of care & medical comfort feels right?
              </h3>
              <p className="mt-1 text-xs text-[#6E655F]">
                Every answer is welcome — honesty makes the best match.
              </p>
              <div className="mt-4 space-y-2.5">
                {CARE_OPTIONS.map((opt) => (
                  <RichOptionCard
                    key={opt.id}
                    emoji={opt.emoji}
                    title={opt.title}
                    sub={opt.sub}
                    selected={answers.careReadiness === opt.id}
                    onClick={() =>
                      setAnswers({ ...answers, careReadiness: opt.id })
                    }
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE4DC] pt-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="rounded-xl px-3 py-2 text-sm font-medium text-[#6E655F] transition hover:text-[#231F20] disabled:cursor-not-allowed disabled:opacity-40"
          >
            ← Back
          </button>

          <button
            type="button"
            onClick={handleClearAndStartFresh}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E655F] underline-offset-4 transition hover:text-[#C86D51] hover:underline"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear & start fresh
          </button>

          {step < 4 ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => setStep((s) => s + 1)}
              className="rounded-xl bg-[#C86D51] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B55D42] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D6B58] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              See My Matches
              <Sparkles className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
