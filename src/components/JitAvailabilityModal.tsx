"use client";

import { useEffect, useState } from "react";
import { CatImage } from "@/components/CatImage";
import type { UiCat, VerifyListingResponse } from "@/types/cat";

interface JitAvailabilityModalProps {
  cat: UiCat | null;
  allCats: UiCat[];
  onClose: () => void;
  onSelectAlternative: (catId: string) => void;
}

export function JitAvailabilityModal({
  cat,
  allCats,
  onClose,
  onSelectAlternative,
}: JitAvailabilityModalProps) {
  const [phase, setPhase] = useState<
    "checking" | "available" | "unavailable" | "error"
  >("checking");

  useEffect(() => {
    if (!cat) return;
    let cancelled = false;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);
    setPhase("checking");

    const runCheck = async () => {
      const minDelay = new Promise((r) => setTimeout(r, 650));

      // Preserve prototype demo intercept for Pippin (jitStatus === 'just_adopted')
      if (cat.jitStatus === "just_adopted") {
        await minDelay;
        if (!cancelled) setPhase("unavailable");
        return;
      }

      try {
        const [res] = await Promise.all([
          fetch("/api/verify-listing", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              catId: cat.dbId,
              canonicalUrl: cat.applyUrl,
            }),
            signal: controller.signal,
          }),
          minDelay,
        ]);

        if (!res.ok) {
          throw new Error("Verification request failed");
        }

        const data = (await res.json()) as VerifyListingResponse;
        if (!cancelled) {
          setPhase(data.live === false ? "unavailable" : "available");
        }
      } catch {
        await minDelay;
        if (!cancelled) setPhase("error");
      } finally {
        clearTimeout(timeoutId);
      }
    };

    runCheck();
    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [cat]);

  if (!cat) return null;

  const isGumtree = cat.sourceType === "gumtree";
  const sourceActionLabel = isGumtree ? "community rehome listing" : cat.shelter;
  const alternatives = allCats
    .filter((c) => c.id !== cat.id && c.jitStatus === "available")
    .slice(0, 3);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-espresso/45 backdrop-blur-[2px]"
      />

      <div className="relative w-full max-w-md bg-surface border border-almond rounded-3xl shadow-2xl p-6 sm:p-7 overflow-hidden">
        {phase === "checking" && (
          <div className="py-6 text-center space-y-3">
            <div className="w-10 h-10 rounded-full border-2 border-almond border-t-terracotta animate-spin mx-auto" />
            <h3 className="font-serif text-lg font-medium text-espresso">
              Verifying live availability…
            </h3>
            <p className="text-xs text-slatewarm">
              Checking {sourceActionLabel} in real time so you never hit a dead
              end.
            </p>
          </div>
        )}

        {phase === "unavailable" && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-terracotta-light text-terracotta-dark text-xs font-semibold px-3 py-1 rounded-full">
              <span>Good news for {cat.name}!</span>
            </div>
            <div>
              <h3 className="font-serif text-xl font-medium text-espresso">
                {cat.name} was placed on hold minutes ago
              </h3>
              <p className="text-xs text-slatewarm mt-1 leading-relaxed">
                Our real-time check caught a status change on {cat.shelter}{" "}
                before sending you to a closed form. Here are 3 similar cats
                still available nearby:
              </p>
            </div>
            <div className="space-y-2">
              {alternatives.map((alt) => (
                <button
                  key={alt.id}
                  type="button"
                  onClick={() => onSelectAlternative(alt.id)}
                  className="w-full text-left bg-cream hover:bg-sand border border-almond rounded-2xl p-3 flex items-center gap-3 transition-colors cursor-pointer"
                >
                  <CatImage
                    src={alt.imageUrl}
                    alt={alt.name}
                    className="w-12 h-12 rounded-xl object-cover shrink-0 bg-sand"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-serif text-sm font-medium text-espresso">
                        {alt.name}
                      </span>
                      <span className="text-xs font-medium text-sage tabular-nums">
                        {alt.feeDisplay}
                      </span>
                    </div>
                    <p className="text-[11px] text-slatewarm truncate">
                      {alt.suburb} · {alt.shelter}
                    </p>
                  </div>
                  <span className="text-xs text-terracotta font-medium shrink-0">
                    &rarr;
                  </span>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-surface hover:bg-sand border border-almond text-espresso text-xs font-medium py-2.5 rounded-full transition-colors cursor-pointer"
            >
              Back to directory
            </button>
          </div>
        )}

        {phase === "available" && (
          <div className="space-y-4 text-center">
            <div className="w-11 h-11 rounded-full bg-sage-light text-sage flex items-center justify-center mx-auto">
              <svg className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-serif text-xl font-medium text-espresso">
                {cat.name} is confirmed available
              </h3>
              <p className="text-xs text-slatewarm mt-1 leading-relaxed">
                Takes you straight to <strong>{cat.shelter}</strong> without any
                extra third-party forms.
              </p>
            </div>
            {isGumtree && (
              <div className="bg-amberwarm-light border border-amberwarm-border rounded-2xl p-3 text-left text-[11px] text-espresso">
                <strong>Reminder:</strong> Always meet {cat.name} in person
                before paying any fee and verify NSW microchip transfer
                paperwork.
              </div>
            )}
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={cat.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="w-full bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium py-3 px-4 rounded-full transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>
                  Continue to {isGumtree ? "Community Listing" : cat.shelter}
                </span>
                <span>&#8599;</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slatewarm hover:text-espresso py-1.5 cursor-pointer"
              >
                Stay on PurrSync
              </button>
            </div>
          </div>
        )}

        {phase === "error" && (
          <div className="space-y-4 text-center">
            <div className="w-11 h-11 rounded-full bg-sand text-slatewarm flex items-center justify-center mx-auto">
              <svg
                className="w-5 h-5"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <h3 className="font-serif text-xl font-medium text-espresso">
                Couldn’t check live status
              </h3>
              <p className="text-xs text-slatewarm mt-1 leading-relaxed">
                We couldn’t confirm {cat.name}’s live status in time.
              </p>
              <p className="text-xs text-slatewarm mt-2 leading-relaxed">
                Your saved shortlist stays safe. You can still open the rescue’s
                listing directly, or keep browsing.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <a
                href={cat.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="w-full bg-terracotta hover:bg-terracotta-dark text-white text-xs sm:text-sm font-medium py-3 px-4 rounded-full transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <span>Open rescue listing</span>
                <span>&#8599;</span>
              </a>
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-slatewarm hover:text-espresso py-1.5 cursor-pointer"
              >
                Back to browsing
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
