"use client";

import { useEffect, useState } from "react";
import {
  cloneQuizAnswers,
  createBlankQuizAnswers,
  isQuizStepValid,
  QUIZ_QUESTIONS,
} from "@/lib/matchmaker";
import type {
  PrototypeQuizAnswers,
  UiEnergy,
  UiHouseholdValue,
  UiLivingValue,
  UiTlc,
  UiVibe,
} from "@/types/cat";

interface MatchmakerQuizModalProps {
  isOpen: boolean;
  initialStep: number;
  quizCompleted: boolean;
  savedAnswers: PrototypeQuizAnswers;
  onClose: () => void;
  onComplete: (answers: PrototypeQuizAnswers) => void;
  onToast: (msg: string) => void;
}

export function MatchmakerQuizModal({
  isOpen,
  initialStep,
  quizCompleted,
  savedAnswers,
  onClose,
  onComplete,
  onToast,
}: MatchmakerQuizModalProps) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<PrototypeQuizAnswers>(
    createBlankQuizAnswers
  );

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep);
      if (!quizCompleted) {
        setDraft(createBlankQuizAnswers());
      } else {
        setDraft(cloneQuizAnswers(savedAnswers));
      }
    }
  }, [isOpen, initialStep, quizCompleted, savedAnswers]);

  if (!isOpen) return null;

  const total = QUIZ_QUESTIONS.length;
  const q = QUIZ_QUESTIONS[step];
  const pct = ((step + 1) / total) * 100;
  const valid = isQuizStepValid(draft, step);
  const selectedVal = draft[q.id];

  const handleSelectOption = (value: string) => {
    if (!q.multi) {
      setDraft((prev) => ({
        ...prev,
        [q.id]:
          q.id === "energy"
            ? (value as UiEnergy)
            : q.id === "vibe"
              ? (value as UiVibe)
              : q.id === "living"
                ? (value as UiLivingValue)
                : (value as UiTlc),
      }));
    } else {
      const val = value as UiHouseholdValue;
      setDraft((prev) => {
        let current = [...(prev.household || [])];
        if (val === "adults_only") {
          current = current.includes("adults_only") ? [] : ["adults_only"];
        } else {
          current = current.filter((v) => v !== "adults_only");
          const idx = current.indexOf(val);
          if (idx !== -1) {
            current.splice(idx, 1);
          } else {
            current.push(val);
          }
        }
        return { ...prev, household: current };
      });
    }
  };

  const handleNext = () => {
    if (!valid) return;
    if (step < total - 1) {
      setStep((s) => s + 1);
    } else {
      onComplete(cloneQuizAnswers(draft));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quizModalTitle"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-espresso/40 backdrop-blur-[2px]"
      />

      <div className="relative w-full max-w-xl bg-cream border border-almond rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-surface border-b border-almond flex items-center justify-between">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
              Optional Matchmaker
            </span>
            <h2
              id="quizModalTitle"
              className="font-serif text-xl font-medium text-espresso"
            >
              Find Your Feline Roommate
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quiz"
            className="p-2 rounded-full hover:bg-sand text-slatewarm hover:text-espresso transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        <div className="w-full h-1 bg-sand">
          <div
            className="h-full bg-terracotta transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="p-6 overflow-y-auto flex-1">
          <div className="mb-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-lg sm:text-xl font-medium text-espresso">
                {q.title}
              </h3>
              {q.multi && (
                <span className="text-[11px] font-semibold uppercase tracking-wider bg-sage-light text-sage border border-sage-border px-2.5 py-0.5 rounded-full">
                  Select all that apply
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slatewarm mt-1">
              {q.subtitle}
            </p>
          </div>

          <div className="space-y-2.5">
            {q.options.map((opt) => {
              const isSelected = q.multi
                ? Array.isArray(selectedVal) &&
                  selectedVal.includes(opt.value as UiHouseholdValue)
                : selectedVal === opt.value;

              const cardClass = isSelected
                ? "border-terracotta bg-terracotta-light/65"
                : "border-almond bg-surface hover:border-slatewarm/50";

              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectOption(opt.value)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-4 ${cardClass}`}
                >
                  <div>
                    <div className="font-medium text-sm text-espresso">
                      {opt.label}
                    </div>
                    {opt.desc && (
                      <p className="text-xs text-slatewarm mt-1 leading-relaxed">
                        {opt.desc}
                      </p>
                    )}
                  </div>

                  {q.multi ? (
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "border-terracotta bg-terracotta text-white"
                          : "border-almond bg-cream"
                      }`}
                    >
                      {isSelected && (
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
                      )}
                    </div>
                  ) : (
                    <div
                      className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                        isSelected
                          ? "border-terracotta bg-terracotta"
                          : "border-almond bg-cream"
                      }`}
                    >
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-white" />
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="px-6 py-4 bg-surface border-t border-almond flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              style={{ visibility: step === 0 ? "hidden" : "visible" }}
              className="text-xs sm:text-sm font-medium text-slatewarm hover:text-espresso px-3 py-2 rounded-full hover:bg-sand transition-colors cursor-pointer"
            >
              &larr; Back
            </button>
            {quizCompleted && (
              <button
                type="button"
                onClick={() => {
                  setDraft(createBlankQuizAnswers());
                  setStep(0);
                  onToast("Cleared answers — starting fresh");
                }}
                className="text-xs font-medium text-slatewarm hover:text-terracotta underline underline-offset-4 px-2 py-1.5 transition-colors cursor-pointer"
              >
                Clear &amp; start fresh
              </button>
            )}
          </div>
          <span className="text-xs text-slatewarm tabular-nums">
            Question {step + 1} of {total}
          </span>
          <button
            type="button"
            disabled={!valid}
            onClick={handleNext}
            className="bg-terracotta hover:bg-terracotta-dark disabled:opacity-40 disabled:hover:bg-terracotta disabled:cursor-not-allowed text-white text-xs sm:text-sm font-medium px-5 py-2.5 rounded-full transition-all cursor-pointer"
          >
            {step === total - 1 ? "See My Matches ✓" : "Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}
