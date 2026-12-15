"use client";

import { useEffect, useState } from "react";
import { CatImage } from "@/components/CatImage";
import type { MatchResult, UiCat } from "@/types/cat";

interface CatDetailDrawerProps {
  cat: UiCat | null;
  isSaved: boolean;
  match: MatchResult | null;
  onClose: () => void;
  onToggleSave: (catId: string) => void;
  onApply: (catId: string) => void;
  onFlagAdopted: () => void;
}

export function CatDetailDrawer({
  cat,
  isSaved,
  match,
  onClose,
  onToggleSave,
  onApply,
  onFlagAdopted,
}: CatDetailDrawerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (cat) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
    }
  }, [cat]);

  if (!cat) return null;

  const isGumtree = cat.sourceType === "gumtree";

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 260);
  };

  return (
    <div
      className="fixed inset-0 z-40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawerCatName"
    >
      <div
        onClick={handleClose}
        className={`drawer-backdrop fixed inset-0 bg-espresso/35 backdrop-blur-[2px] ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className={`drawer-panel fixed inset-y-0 right-0 w-full max-w-xl bg-cream border-l border-almond shadow-2xl transform flex flex-col ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Drawer Top Bar */}
        <div className="h-16 px-6 bg-cream/95 backdrop-blur-md border-b border-almond flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2 text-xs text-sage font-medium tabular-nums">
            <span className="w-2 h-2 rounded-full bg-sage live-dot" />
            <span>Verified available · {cat.verifiedMinsAgo} mins ago</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(cat.id)}
              className="inline-flex items-center gap-1.5 bg-surface hover:bg-sand border border-almond text-espresso text-xs font-medium px-3 py-1.5 rounded-full transition-colors cursor-pointer"
            >
              <svg
                className={`w-3.5 h-3.5 ${
                  isSaved ? "text-terracotta fill-terracotta" : ""
                }`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
              <span>{isSaved ? "Saved" : "Save"}</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close details"
              className="p-2 rounded-full bg-surface border border-almond text-slatewarm hover:text-espresso transition-colors cursor-pointer"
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
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="rounded-3xl overflow-hidden border border-almond aspect-[4/3] bg-sand">
            <CatImage
              src={cat.imageUrl}
              alt={cat.name}
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              {isGumtree ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amberwarm bg-amberwarm-light border border-amberwarm-border px-2.5 py-0.5 rounded-full">
                  Community Rehome
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage bg-sage-light border border-sage-border px-2.5 py-0.5 rounded-full">
                  Accredited Shelter · {cat.shelter}
                </span>
              )}
              <span className="text-xs text-slatewarm bg-sand px-2.5 py-0.5 rounded-full">
                {cat.archetype}
              </span>
            </div>

            <div className="flex items-baseline justify-between gap-4">
              <h2
                id="drawerCatName"
                className="font-serif text-3xl font-medium text-espresso"
              >
                {cat.name}
              </h2>
              <span className="text-lg font-semibold text-espresso tabular-nums">
                {cat.feeDisplay}
              </span>
            </div>

            <p className="text-sm text-slatewarm mt-1 tabular-nums">
              {cat.breed} · {cat.ageText} ({cat.lifeStage}) · {cat.suburb} (
              {cat.distanceKm} km away)
            </p>
          </div>

          {match && (
            <div className="bg-sage-light/75 border border-sage-border rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-sage">
                  Matchmaker Compatibility
                </span>
                <span className="text-sm font-bold text-sage tabular-nums">
                  {match.score}% Match
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {match.reasons.map((r) => (
                  <span
                    key={r}
                    className="text-xs bg-surface text-espresso border border-sage-border px-2.5 py-1 rounded-full"
                  >
                    &#10003; {r}
                  </span>
                ))}
              </div>
              {match.warnings.length > 0 && (
                <div className="mt-3 pt-3 border-t border-almond space-y-1.5">
                  {match.warnings.map((w) => (
                    <p
                      key={w}
                      className="text-xs text-terracotta-dark flex items-start gap-1.5"
                    >
                      <span className="font-bold">!</span>
                      <span>{w}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {isGumtree && (
            <div className="bg-amberwarm-light/85 border border-amberwarm-border rounded-2xl p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-amberwarm">
                  Safe Private-Rehome Guidance (NSW)
                </span>
                <span className="text-[11px] font-semibold text-amberwarm bg-surface px-2 py-0.5 rounded-full border border-amberwarm-border tabular-nums">
                  NSW Microchip: {cat.microchipId}
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-espresso leading-relaxed">
                <li>
                  • <strong>Meet in person first:</strong> Never pay a deposit
                  or rehoming fee before meeting {cat.name} in person.
                </li>
                <li>
                  • <strong>NSW Pet Registry Transfer:</strong> Ask the owner to
                  complete the <em>Change of Owner (C3B)</em> form or online NSW
                  Pet Registry transfer at handover.
                </li>
                <li>
                  • <strong>PurrSync Guardrail:</strong> Community rehomes are
                  capped at &le;$400 AUD cost-recovery to exclude commercial
                  breeders.
                </li>
              </ul>
            </div>
          )}

          <div className="bg-surface border border-almond rounded-2xl p-4 space-y-2.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-terracotta block">
              TL;DR
            </span>
            <ul className="space-y-1.5 text-sm text-espresso">
              <li>
                <strong className="font-medium">Vibe:</strong>{" "}
                {cat.tldrSummary?.vibe || cat.archetype}
              </li>
              <li>
                <strong className="font-medium">Ideal home:</strong>{" "}
                {cat.tldrSummary?.ideal_home ||
                  (cat.indoorOnly
                    ? "Indoor-only home"
                    : "Indoors or secure catio")}
              </li>
              <li>
                <strong className="font-medium">Care notes:</strong>{" "}
                {cat.tldrSummary?.care_notes || cat.vetCardSummary}
              </li>
            </ul>
            <p className="text-[11px] text-slatewarm pt-1">
              Summarised from the shelter&apos;s listing
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium text-espresso mb-2">
              About {cat.name}
            </h3>
            <p className="text-sm text-slatewarm leading-relaxed whitespace-pre-line">
              {cat.bio}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium text-espresso mb-2.5">
              Vet Work &amp; Identification
            </h3>
            <div className="flex flex-wrap gap-2">
              {cat.vetChecklist.map((v) =>
                v.done ? (
                  <span
                    key={v.label}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-sage-light text-sage border border-sage-border px-3 py-1 rounded-full"
                  >
                    &#10003; {v.label}
                  </span>
                ) : (
                  <span
                    key={v.label}
                    className="inline-flex items-center gap-1 text-xs font-medium bg-amberwarm-light text-amberwarm border border-amberwarm-border px-3 py-1 rounded-full"
                  >
                    ! {v.label}
                  </span>
                )
              )}
            </div>
            <p className="text-[11px] text-slatewarm mt-2 tabular-nums">
              NSW Microchip ID: {cat.microchipId}
            </p>
          </div>

          <div>
            <h3 className="font-serif text-base font-medium text-espresso mb-2.5">
              What this cat needs at home
            </h3>
            {cat.goodToKnow && cat.goodToKnow.length > 0 ? (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {cat.goodToKnow.map((item) => (
                  <li
                    key={item}
                    className="bg-surface border border-almond rounded-xl px-3.5 py-2.5 text-xs text-espresso flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-sage shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slatewarm">No available data</p>
            )}
          </div>
        </div>

        {/* Drawer Bottom CTA */}
        <div className="p-5 bg-surface border-t border-almond shrink-0 space-y-2.5">
          <p className="text-[11px] text-slatewarm leading-snug px-1">
            Details are gathered automatically from shelter sources and can
            sometimes have errors—please double-check everything on the official
            shelter listing.
          </p>
          <button
            type="button"
            onClick={() => onApply(cat.id)}
            className="w-full bg-terracotta hover:bg-terracotta-dark text-white font-medium text-sm py-3.5 px-5 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>
              {isGumtree
                ? "View Community Listing & Message Owner"
                : `Apply at ${cat.shelter}`}
            </span>
            <svg
              className="w-4 h-4"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 15.5l11-11m0 0H7.5m8 0v8"
              />
            </svg>
          </button>
          <div className="flex items-center justify-between text-[11px] text-slatewarm px-1">
            <span>
              {isGumtree
                ? "External community rehome listing (capped ≤$400 AUD)"
                : ""}
            </span>
            <button
              type="button"
              onClick={() => {
                handleClose();
                onFlagAdopted();
              }}
              className="underline hover:text-espresso cursor-pointer"
            >
              Report already adopted
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
