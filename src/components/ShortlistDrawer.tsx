"use client";

import { useEffect, useState } from "react";
import { CatImage } from "@/components/CatImage";
import type { UiCat } from "@/types/cat";

interface ShortlistDrawerProps {
  isOpen: boolean;
  savedCats: UiCat[];
  onClose: () => void;
  onSelectCat: (catId: string) => void;
  onRemoveCat: (catId: string) => void;
}

export function ShortlistDrawer({
  isOpen,
  savedCats,
  onClose,
  onSelectCat,
  onRemoveCat,
}: ShortlistDrawerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const id = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(id);
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 260);
  };

  return (
    <div
      className="fixed inset-0 z-40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortlistTitle"
    >
      <div
        onClick={handleClose}
        className={`drawer-backdrop fixed inset-0 bg-espresso/35 backdrop-blur-[2px] ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      <div
        className={`drawer-panel fixed inset-y-0 right-0 w-full max-w-md bg-cream border-l border-almond shadow-2xl transform flex flex-col ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="h-16 px-6 bg-cream/95 backdrop-blur-md border-b border-almond flex items-center justify-between shrink-0">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-terracotta">
              Your Shortlist
            </span>
            <h2
              id="shortlistTitle"
              className="font-serif text-lg font-medium text-espresso"
            >
              Saved Sydney Cats
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shortlist"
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

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {savedCats.length === 0 ? (
            <div className="bg-surface border border-almond rounded-3xl p-8 text-center mt-6">
              <p className="font-serif text-lg font-medium text-espresso mb-1">
                No saved cats yet
              </p>
              <p className="text-xs text-slatewarm leading-relaxed">
                Tap the heart icon on any cat card to build a shortlist. Saved
                cats are stored right in this browser—no account needed.
              </p>
            </div>
          ) : (
            <>
              <div className="bg-sand/70 border border-almond rounded-2xl px-4 py-3 text-xs text-slatewarm leading-relaxed">
                <span className="font-semibold text-espresso block mb-0.5">
                  Saved on this device only
                </span>
                Your shortlisted cats stay right here if you close this tab or
                refresh, though they won&apos;t carry over to another phone,
                computer, or private browsing window.
              </div>
              {savedCats.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-surface border border-almond rounded-2xl p-3 flex items-center gap-3.5"
                >
                  <CatImage
                    src={cat.imageUrl}
                    alt={cat.name}
                    onClick={() => {
                      handleClose();
                      setTimeout(() => onSelectCat(cat.id), 270);
                    }}
                    className="w-16 h-16 rounded-xl object-cover shrink-0 bg-sand cursor-pointer"
                  />
                  <div
                    onClick={() => {
                      handleClose();
                      setTimeout(() => onSelectCat(cat.id), 270);
                    }}
                    className="flex-1 min-w-0 cursor-pointer"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-serif text-base font-medium text-espresso truncate">
                        {cat.name}
                      </h3>
                      <span className="text-xs font-semibold text-espresso tabular-nums">
                        {cat.feeDisplay}
                      </span>
                    </div>
                    <p className="text-xs text-slatewarm truncate">
                      {cat.suburb} · {cat.shelter}
                    </p>
                    <p className="text-[11px] text-sage mt-1 tabular-nums">
                      Verified {cat.verifiedMinsAgo}m ago
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveCat(cat.id)}
                    aria-label={`Remove ${cat.name}`}
                    className="p-2 text-slatewarm hover:text-terracotta rounded-full hover:bg-sand transition-colors cursor-pointer"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
