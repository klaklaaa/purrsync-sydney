"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Info,
  Loader2,
  MapPin,
  ShieldCheck,
  X,
} from "lucide-react";
import { resolveCatImageSrc } from "@/lib/image";
import type { Cat, CatStatus, VerifyListingResponse } from "@/types/cat";

const PLATFORM_LABELS: Record<Cat["source_platform"], string> = {
  petrescue: "PetRescue Accredited Rescue",
  cpsnsw: "Cat Protection Society of NSW",
  rspcansw: "RSPCA NSW Shelter",
  gumtree: "Community Rehome (via Gumtree ≤ $400)",
};

interface CatDetailDrawerProps {
  cat: Cat | null;
  onClose: () => void;
  onStatusChange?: (catId: string, newStatus: CatStatus) => void;
}

export function CatDetailDrawer({
  cat,
  onClose,
  onStatusChange,
}: CatDetailDrawerProps) {
  const [imgSrc, setImgSrc] = useState("/cat-fallback.svg");
  const [verifying, setVerifying] = useState(false);
  const [tombstone, setTombstone] = useState<string | null>(null);

  useEffect(() => {
    if (cat) {
      setImgSrc(resolveCatImageSrc(cat.image_url));
      setTombstone(null);
    }
  }, [cat]);

  if (!cat) return null;

  const isGumtree = cat.source_platform === "gumtree";

  const handleApply = async () => {
    setVerifying(true);
    setTombstone(null);

    try {
      const res = await fetch("/api/verify-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          catId: cat.id,
          canonicalUrl: cat.canonical_url,
        }),
      });
      const data = (await res.json()) as VerifyListingResponse;
      if (!data.live) {
        setTombstone(data.reason || "This listing is no longer available.");
        onStatusChange?.(cat.id, data.status);
        return;
      }
      window.open(cat.canonical_url, "_blank", "noopener,noreferrer");
    } catch {
      window.open(cat.canonical_url, "_blank", "noopener,noreferrer");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#231F20]/40 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-cat-name"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-[#EAE4DC] bg-[#FAF8F5] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/3] w-full bg-white">
          <img
            src={imgSrc}
            alt={`${cat.name} — ${cat.breed} in ${cat.suburb}`}
            className="h-full w-full object-cover"
            onError={() => setImgSrc("/cat-fallback.svg")}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 rounded-full bg-white/95 p-2 text-[#231F20] shadow-sm hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute bottom-3 left-4 flex flex-wrap gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold shadow-xs ${
                isGumtree
                  ? "bg-[#FAF8F5] text-[#C86D51] border border-[#C86D51]/30"
                  : "bg-[#3D6B58] text-white"
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {PLATFORM_LABELS[cat.source_platform]}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2
                id="drawer-cat-name"
                className="font-editorial text-3xl font-semibold text-[#231F20]"
              >
                {cat.name}
              </h2>
              <p className="mt-0.5 text-sm font-medium text-[#C86D51]">
                {cat.archetype} · {cat.breed}
              </p>
            </div>
            <div className="tabular-nums rounded-xl border border-[#EAE4DC] bg-white px-3.5 py-2 text-right">
              <div className="text-lg font-bold text-[#231F20]">
                ${cat.fee_aud}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#6E655F]">
                AUD Fee
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#6E655F]">
            <span className="inline-flex items-center gap-1 rounded-lg border border-[#EAE4DC] bg-white px-2.5 py-1">
              <MapPin className="h-3.5 w-3.5 text-[#C86D51]" />
              {cat.suburb}, {cat.region}
            </span>
            <span className="rounded-lg border border-[#EAE4DC] bg-white px-2.5 py-1">
              {cat.life_stage} · {cat.age_label}
            </span>
            <span className="rounded-lg border border-[#EAE4DC] bg-white px-2.5 py-1">
              {cat.coat} Coat
            </span>
          </div>

          {/* Vet-work Tags */}
          <div className="mt-5 rounded-xl border border-[#EAE4DC] bg-white p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E655F]">
              Veterinary & NSW Registry Status
            </h3>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {cat.desexed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4F1] px-2.5 py-1 text-xs font-medium text-[#3D6B58]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Desexed
                </span>
              )}
              {cat.microchipped && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4F1] px-2.5 py-1 text-xs font-medium text-[#3D6B58]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Microchipped
                </span>
              )}
              {cat.vaccinated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4F1] px-2.5 py-1 text-xs font-medium text-[#3D6B58]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Vaccinated
                </span>
              )}
            </div>
            {cat.microchip_number && (
              <p className="tabular-nums mt-2.5 text-xs text-[#6E655F]">
                NSW Microchip: <span className="font-medium text-[#231F20]">{cat.microchip_number}</span>
              </p>
            )}
          </div>

          {/* Editorial Quirk & Bio */}
          <div className="mt-5">
            <blockquote className="rounded-xl border-l-2 border-[#C86D51] bg-white px-4 py-3 text-sm italic text-[#231F20]">
              “{cat.quirk}”
            </blockquote>
            <p className="mt-4 text-sm leading-relaxed text-[#231F20]/90">
              {cat.bio_raw}
            </p>
          </div>

          {/* NSW Private Rehome Guidance for Gumtree listings */}
          {isGumtree && (
            <div className="mt-5 rounded-xl border border-[#C86D51]/30 bg-white p-4">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C86D51]" />
                <div className="text-xs leading-relaxed text-[#6E655F]">
                  <p className="font-semibold text-[#231F20]">
                    NSW Private Rehome Guidance
                  </p>
                  <p className="mt-1">
                    This is a community rehome (capped at ≤ $400 AUD with a
                    verified 15-digit microchip). Always meet the cat in person,
                    sight vaccination certificates, complete a{" "}
                    <strong>NSW Pet Registry</strong> change-of-owner transfer,
                    and never send deposits sight-unseen.
                  </p>
                </div>
              </div>
            </div>
          )}

          {tombstone && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-[#C86D51]/30 bg-white p-3 text-xs text-[#231F20]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C86D51]" />
              <span>{tombstone}</span>
            </div>
          )}

          <div className="mt-auto pt-6">
            <button
              type="button"
              onClick={handleApply}
              disabled={verifying || Boolean(tombstone)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#C86D51] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#B55D42] disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verifying Live Listing...
                </>
              ) : tombstone ? (
                "Listing No Longer Available"
              ) : (
                <>
                  Continue to {isGumtree ? "Gumtree Listing" : "Adoption Application"}
                  <ExternalLink className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
