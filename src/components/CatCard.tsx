"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import { resolveCatImageSrc } from "@/lib/image";
import type { Cat, CatStatus, VerifyListingResponse } from "@/types/cat";

const PLATFORM_LABELS: Record<Cat["source_platform"], string> = {
  petrescue: "PetRescue",
  cpsnsw: "Cat Protection Society NSW",
  rspcansw: "RSPCA NSW",
  gumtree: "Community Rehome (Gumtree ≤ $400)",
};

interface CatCardProps {
  cat: Cat;
  matchScore?: number;
  matchChips?: string[];
  onSelect?: (cat: Cat) => void;
  onStatusChange?: (catId: string, newStatus: CatStatus) => void;
}

export function CatCard({
  cat,
  matchScore,
  matchChips = [],
  onSelect,
  onStatusChange,
}: CatCardProps) {
  const [verifying, setVerifying] = useState(false);
  const [tombstone, setTombstone] = useState<string | null>(null);
  const [imgSrc, setImgSrc] = useState(() =>
    resolveCatImageSrc(cat.image_url)
  );

  const isGumtree = cat.source_platform === "gumtree";

  const handleApply = async (e: React.MouseEvent) => {
    e.stopPropagation();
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
        setTombstone(
          data.reason || "This listing is no longer available."
        );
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
    <article
      onClick={() => onSelect?.(cat)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-[#EAE4DC] bg-white transition hover:border-[#C86D51]/50 hover:shadow-sm"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5]">
        <img
          src={imgSrc}
          alt={`${cat.name} — ${cat.breed} in ${cat.suburb}`}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          loading="lazy"
          onError={() => setImgSrc("/cat-fallback.svg")}
        />

        {/* Top-left Match or Provenance/Freshness Badge */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {typeof matchScore === "number" ? (
            <span className="tabular-nums inline-flex items-center gap-1 rounded-full bg-[#3D6B58] px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
              {matchScore}% Match
            </span>
          ) : isGumtree ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#C86D51]/30 bg-[#FAF8F5]/95 px-2.5 py-1 text-[11px] font-semibold text-[#C86D51]">
              Community Rehome ≤ $400
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF4F1] px-2.5 py-1 text-[11px] font-semibold text-[#3D6B58]">
              <CheckCircle2 className="h-3 w-3" />
              Verified Live
            </span>
          )}

          {cat.traits_json.bonded_pair && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#231F20]">
              Bonded Pair
            </span>
          )}
          {cat.traits_json.fiv_positive && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-[#231F20]">
              FIV+
            </span>
          )}
        </div>

        {/* Top-right Fee */}
        <div className="tabular-nums absolute right-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#231F20]">
          ${cat.fee_aud}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-editorial text-xl font-semibold capitalize text-[#231F20]">
              {cat.name}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#C86D51]">
              {cat.archetype}
            </p>
          </div>
          <span className="rounded-lg border border-[#EAE4DC] bg-[#FAF8F5] px-2 py-1 text-[11px] font-medium text-[#6E655F]">
            {cat.life_stage} · {cat.age_label}
          </span>
        </div>

        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-[#6E655F]">
          “{cat.quirk}”
        </p>

        {/* Transparent Match Chips */}
        {matchChips.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {matchChips.map((chip) => (
              <span
                key={chip}
                className="rounded-full bg-[#EEF4F1] px-2.5 py-0.5 text-[11px] font-medium text-[#3D6B58]"
              >
                {chip}
              </span>
            ))}
          </div>
        )}

        {/* Location & Vet Badges */}
        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#EAE4DC] pt-3 text-xs text-[#6E655F]">
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#C86D51]" />
              {cat.suburb}, {cat.region}
            </span>
            <span className="inline-flex items-center gap-1 text-[#3D6B58]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {cat.desexed && cat.microchipped
                ? "Desexed & Chipped"
                : "Microchipped"}
            </span>
          </div>

          {tombstone && (
            <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#C86D51]/30 bg-[#FAF8F5] p-2.5 text-xs text-[#231F20]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C86D51]" />
              <span>{tombstone}</span>
            </div>
          )}

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-[11px] text-[#6E655F]">
              via {PLATFORM_LABELS[cat.source_platform]}
            </span>

            <button
              type="button"
              onClick={handleApply}
              disabled={verifying || Boolean(tombstone)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B55D42] disabled:opacity-50"
            >
              {verifying ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Checking...
                </>
              ) : tombstone ? (
                "Unavailable"
              ) : (
                <>
                  Apply
                  <ExternalLink className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
