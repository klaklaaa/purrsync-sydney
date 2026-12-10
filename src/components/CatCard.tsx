"use client";

import { CatImage } from "@/components/CatImage";
import type { MatchResult, UiCat } from "@/types/cat";

interface CatCardProps {
  cat: UiCat;
  isSaved: boolean;
  match: MatchResult | null;
  onOpen: (catId: string) => void;
  onToggleSave: (catId: string) => void;
}

export function CatCard({
  cat,
  isSaved,
  match,
  onOpen,
  onToggleSave,
}: CatCardProps) {
  const isGumtree = cat.sourceType === "gumtree";
  const isVetPending =
    cat.vetCardSummary.includes("Not yet") ||
    cat.vetCardSummary.includes("due");

  return (
    <article
      onClick={() => onOpen(cat.id)}
      className="cat-card group bg-surface border border-almond rounded-3xl overflow-hidden flex flex-col cursor-pointer"
    >
      <div className="relative aspect-[4/3] bg-sand overflow-hidden">
        <CatImage
          src={cat.imageUrl}
          alt={cat.name}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          {match ? (
            <div className="inline-flex items-center gap-1.5 bg-sage text-white text-xs font-medium px-3 py-1 rounded-full shadow-sm tabular-nums">
              <span>{match.score}% Match</span>
              <span className="opacity-75">·</span>
              <span>{cat.archetype}</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 bg-surface/95 backdrop-blur-sm border border-almond text-espresso text-[11px] font-medium px-2.5 py-1 rounded-full tabular-nums">
              <span className="w-1.5 h-1.5 rounded-full bg-sage live-dot" />
              <span>Verified {cat.verifiedMinsAgo}m ago</span>
            </div>
          )}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(cat.id);
            }}
            aria-label={`Save ${cat.name}`}
            className="w-9 h-9 rounded-full bg-surface/95 backdrop-blur-sm border border-almond flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
          >
            <svg
              className={`w-4 h-4 ${
                isSaved ? "text-terracotta fill-terracotta" : "text-espresso"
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
          </button>
        </div>

        <div className="quirk-pill absolute bottom-3 left-3 right-3 pointer-events-none">
          <div className="bg-espresso/90 backdrop-blur-sm text-cream text-xs px-3.5 py-2 rounded-2xl leading-snug">
            <span className="text-terracotta-light font-semibold">Quirk:</span>{" "}
            {cat.quirk}
          </div>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-2">
            {isGumtree ? (
              <span className="inline-flex items-center gap-1 bg-amberwarm-light border border-amberwarm-border text-amberwarm text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <svg
                  className="w-3 h-3 shrink-0"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                </svg>
                <span>{cat.shelter}</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 bg-sage-light border border-sage-border text-sage text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                <svg
                  className="w-3 h-3 shrink-0"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 1.944A11.954 11.954 0 012.166 5C2.056 5.649 2 6.319 2 7c0 5.225 3.34 9.67 8 11.317C14.66 16.67 18 12.225 18 7c0-.682-.057-1.35-.166-2.001A11.954 11.954 0 0110 1.944zM13.707 8.707a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                <span>{cat.shelter}</span>
              </span>
            )}
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-xl font-medium text-espresso group-hover:text-terracotta transition-colors">
                {cat.name}
              </h2>
              <span className="text-xs font-medium text-slatewarm tabular-nums">
                {cat.ageText} · {cat.lifeStage}
              </span>
            </div>
            <span className="text-xs font-semibold text-espresso tabular-nums">
              {cat.feeDisplay}
            </span>
          </div>

          <p className="text-xs text-slatewarm mt-1 tabular-nums">
            {cat.suburb} · {cat.distanceKm} km away
            {cat.rehomeContext ? ` · ${cat.rehomeContext}` : ""}
          </p>

          <p
            className={`text-[11px] font-medium ${
              isVetPending ? "text-amberwarm" : "text-slatewarm"
            } mt-2`}
          >
            {cat.vetCardSummary}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-3.5">
            <span className="text-[11px] font-medium bg-sand text-espresso px-2.5 py-1 rounded-full">
              {cat.archetype}
            </span>
            {cat.indoorOnly ? (
              <span className="text-[11px] font-medium bg-cream border border-almond text-slatewarm px-2.5 py-1 rounded-full">
                Indoor-only
              </span>
            ) : (
              <span className="text-[11px] font-medium bg-cream border border-almond text-slatewarm px-2.5 py-1 rounded-full">
                Indoor / Catio
              </span>
            )}
            {cat.specialNeedsLabel ? (
              <span className="text-[11px] font-medium bg-sage-light text-sage border border-sage-border px-2.5 py-1 rounded-full">
                {cat.specialNeedsLabel}
              </span>
            ) : (
              <span className="text-[11px] font-medium bg-cream border border-almond text-slatewarm px-2.5 py-1 rounded-full">
                {cat.coat}
              </span>
            )}
          </div>

          {match && match.reasons.length > 0 && (
            <div className="mt-3 pt-2.5 border-t border-almond/80 flex flex-wrap gap-1.5">
              {match.reasons.map((r) => (
                <span
                  key={r}
                  className="text-[11px] text-sage bg-sage-light/70 px-2 py-0.5 rounded-md"
                >
                  &#10003; {r}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-almond/70 flex items-center justify-between text-[11px] text-slatewarm tabular-nums">
          <span>Synced {cat.verifiedMinsAgo}m ago</span>
          <span className="font-medium text-espresso group-hover:text-terracotta transition-colors">
            View profile &rarr;
          </span>
        </div>
      </div>
    </article>
  );
}
