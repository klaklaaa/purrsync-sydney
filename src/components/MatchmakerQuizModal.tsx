"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Sparkles, X } from "lucide-react";
import type {
  AffectionStyle,
  CareReadiness,
  DailyRoutine,
  HomeSetting,
  HouseholdMember,
  QuizAnswers,
} from "@/types/cat";

export const BLANK_QUIZ_ANSWERS: QuizAnswers = {
  household: [],
  homeSetting: null,
  dailyRoutine: null,
  affectionStyle: null,
  careReadiness: null,
};

const HOUSEHOLD_OPTIONS: HouseholdMember[] = [
  "Just humans",
  "Kids under 10",
  "Cat(s)",
  "Dog(s)",
];

interface MatchmakerQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (answers: QuizAnswers) => void;
}

export function MatchmakerQuizModal({
  isOpen,
  onClose,
  onComplete,
}: MatchmakerQuizModalProps) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(BLANK_QUIZ_ANSWERS);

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
      // If selecting "Just humans", clear others; if selecting others, remove "Just humans"
      if (member === "Just humans") {
        return { ...prev, household: ["Just humans"] };
      }
      return {
        ...prev,
        household: [...prev.household.filter((m) => m !== "Just humans"), member],
      };
    });
  };

  const canProceed =
    (step === 0 && answers.household.length > 0) ||
    (step === 1 && answers.homeSetting !== null) ||
    (step === 2 && answers.dailyRoutine !== null) ||
    (step === 3 && answers.affectionStyle !== null) ||
    (step === 4 && answers.careReadiness !== null);

  const handleFinish = () => {
    onComplete(answers);
    setStep(0);
    setAnswers(BLANK_QUIZ_ANSWERS);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F20]/40 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-title"
    >
      <div className="w-full max-w-xl rounded-2xl border border-[#EAE4DC] bg-[#FAF8F5] p-6 shadow-xl sm:p-8">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF4F1] px-3 py-1 text-xs font-semibold text-[#3D6B58]">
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
        <div className="mt-6 min-h-[230px]">
          {step === 0 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                Who shares your Sydney home?
              </h3>
              <p className="mt-1 text-sm text-[#6E655F]">
                Select all that apply.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {HOUSEHOLD_OPTIONS.map((option) => {
                  const selected = answers.household.includes(option);
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => toggleHousehold(option)}
                      className={`flex items-center justify-between rounded-xl border px-4 py-3.5 text-left text-sm font-medium transition ${
                        selected
                          ? "border-[#C86D51] bg-white text-[#231F20] ring-1 ring-[#C86D51]"
                          : "border-[#EAE4DC] bg-white text-[#6E655F] hover:border-[#C86D51]/50 hover:text-[#231F20]"
                      }`}
                    >
                      <span>{option}</span>
                      {selected && (
                        <Check className="h-4 w-4 text-[#C86D51]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What best describes your space?
              </h3>
              <div className="mt-4 space-y-2.5">
                {[
                  {
                    id: "apartment" as HomeSetting,
                    label: "Apartment or unit",
                    sub: "Indoor-only living with sunny windowsills",
                  },
                  {
                    id: "house_enclosed" as HomeSetting,
                    label: "House with enclosed courtyard / catio",
                    sub: "Room to roam safely",
                  },
                  {
                    id: "quiet_retreat" as HomeSetting,
                    label: "Quiet, low-foot-traffic home",
                    sub: "Ideal for shy or senior cats",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers({ ...answers, homeSetting: opt.id })
                    }
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      answers.homeSetting === opt.id
                        ? "border-[#C86D51] bg-white ring-1 ring-[#C86D51]"
                        : "border-[#EAE4DC] bg-white hover:border-[#C86D51]/50"
                    }`}
                  >
                    <div className="text-sm font-medium text-[#231F20]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#6E655F]">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                What does a typical weekday look like?
              </h3>
              <div className="mt-4 space-y-2.5">
                {[
                  {
                    id: "wfh_company" as DailyRoutine,
                    label: "Home most of the day (WFH)",
                    sub: "Ready for a desk-side supervisor",
                  },
                  {
                    id: "balanced_day" as DailyRoutine,
                    label: "Out during work hours, home evenings",
                    sub: "Best with an independent or balanced cat",
                  },
                  {
                    id: "calm_evenings" as DailyRoutine,
                    label: "Slow, predictable evenings",
                    sub: "Reading, tea, and quiet company",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers({ ...answers, dailyRoutine: opt.id })
                    }
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      answers.dailyRoutine === opt.id
                        ? "border-[#C86D51] bg-white ring-1 ring-[#C86D51]"
                        : "border-[#EAE4DC] bg-white hover:border-[#C86D51]/50"
                    }`}
                  >
                    <div className="text-sm font-medium text-[#231F20]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#6E655F]">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                Which feline personality draws you in?
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {[
                  {
                    id: "velcro_lap" as AffectionStyle,
                    label: "Velcro lap-cat",
                    sub: "Follows you room to room",
                  },
                  {
                    id: "gentle_companion" as AffectionStyle,
                    label: "Gentle companion",
                    sub: "Soft purrs, calm presence",
                  },
                  {
                    id: "playful_entertainer" as AffectionStyle,
                    label: "Playful entertainer",
                    sub: "Feather wands & zoomies",
                  },
                  {
                    id: "independent_roommate" as AffectionStyle,
                    label: "Independent roommate",
                    sub: "Affectionate on their own terms",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers({ ...answers, affectionStyle: opt.id })
                    }
                    className={`rounded-xl border px-4 py-3 text-left transition ${
                      answers.affectionStyle === opt.id
                        ? "border-[#C86D51] bg-white ring-1 ring-[#C86D51]"
                        : "border-[#EAE4DC] bg-white hover:border-[#C86D51]/50"
                    }`}
                  >
                    <div className="text-sm font-medium text-[#231F20]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#6E655F]">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div>
              <h3 className="font-editorial text-lg font-medium text-[#231F20]">
                How comfortable are you with extra TLC?
              </h3>
              <div className="mt-4 space-y-2.5">
                {[
                  {
                    id: "standard" as CareReadiness,
                    label: "First-time or standard care",
                    sub: "Confident, socialised cats ready to settle in",
                  },
                  {
                    id: "patient_shy" as CareReadiness,
                    label: "Happy to give a shy cat time",
                    sub: "Patient decompression over a few weeks",
                  },
                  {
                    id: "special_care_ready" as CareReadiness,
                    label: "Open to FIV+ or special needs",
                    sub: "Ready for a gentle soul needing extra care",
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers({ ...answers, careReadiness: opt.id })
                    }
                    className={`w-full rounded-xl border px-4 py-3 text-left transition ${
                      answers.careReadiness === opt.id
                        ? "border-[#C86D51] bg-white ring-1 ring-[#C86D51]"
                        : "border-[#EAE4DC] bg-white hover:border-[#C86D51]/50"
                    }`}
                  >
                    <div className="text-sm font-medium text-[#231F20]">
                      {opt.label}
                    </div>
                    <div className="text-xs text-[#6E655F]">{opt.sub}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between border-t border-[#EAE4DC] pt-4">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-[#6E655F] transition hover:text-[#231F20] disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>

          {step < 4 ? (
            <button
              type="button"
              disabled={!canProceed}
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C86D51] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#B55D42] disabled:opacity-40"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canProceed}
              onClick={handleFinish}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#3D6B58] px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-95 disabled:opacity-40"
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
