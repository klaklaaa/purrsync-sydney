"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import type {
  CoatLength,
  FeeBracket,
  FilterState,
  LifeStage,
  SpecialCareFilter,
  SydneyRegion,
} from "@/types/cat";

const REGIONS: SydneyRegion[] = [
  "Inner West",
  "Eastern Suburbs",
  "North Shore",
  "Northern Beaches",
  "Western Sydney",
  "South Sydney & St George",
  "Hills District",
];

const LIFE_STAGES: LifeStage[] = ["Kitten", "Juvenile", "Adult", "Senior"];
const COATS: CoatLength[] = ["Short", "Medium", "Long"];

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  totalCount: number;
}

export function FilterBar({
  filters,
  onChange,
  onReset,
  totalCount,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.region !== "all" ||
    filters.lifeStage !== "all" ||
    filters.coat !== "all" ||
    filters.feeBracket !== "all" ||
    filters.specialCare !== "all" ||
    filters.includeGumtree ||
    filters.searchQuery.trim().length > 0;

  return (
    <section
      aria-label="Lifestyle filters"
      className="rounded-2xl border border-[#EAE4DC] bg-white p-5 shadow-[0_1px_2px_rgba(35,31,32,0.03)]"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E655F]" />
          <input
            type="text"
            value={filters.searchQuery}
            onChange={(e) =>
              onChange({ ...filters, searchQuery: e.target.value })
            }
            placeholder="Search by name, suburb, or trait..."
            className="w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] py-2.5 pl-10 pr-4 text-sm text-[#231F20] placeholder:text-[#6E655F] focus:border-[#C86D51] focus:outline-none"
          />
        </div>

        {/* Gumtree <= $400 toggle + count */}
        <div className="flex flex-wrap items-center gap-4">
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3.5 py-2 text-xs font-medium text-[#231F20] transition hover:border-[#C86D51]/50">
            <input
              type="checkbox"
              checked={filters.includeGumtree}
              onChange={(e) =>
                onChange({ ...filters, includeGumtree: e.target.checked })
              }
              className="h-4 w-4 rounded border-[#EAE4DC] accent-[#C86D51]"
            />
            <span>Community Rehomes via Gumtree ≤ $400</span>
          </label>

          <span className="tabular-nums text-xs font-medium text-[#6E655F]">
            {totalCount} {totalCount === 1 ? "cat" : "cats"} available
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#C86D51] hover:underline"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Discrete Lifestyle Filters */}
      <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#EAE4DC] pt-4 sm:grid-cols-2 lg:grid-cols-5">
        {/* Region */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E655F]">
            Sydney Region
          </label>
          <select
            value={filters.region}
            onChange={(e) =>
              onChange({
                ...filters,
                region: e.target.value as SydneyRegion | "all",
              })
            }
            className="w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 py-2 text-sm text-[#231F20] focus:border-[#C86D51] focus:outline-none"
          >
            <option value="all">All Greater Sydney</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        {/* Discrete Life Stage (no sliders) */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E655F]">
            Life Stage
          </label>
          <div className="flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => onChange({ ...filters, lifeStage: "all" })}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                filters.lifeStage === "all"
                  ? "bg-[#231F20] text-white"
                  : "bg-[#FAF8F5] text-[#6E655F] hover:text-[#231F20]"
              }`}
            >
              Any
            </button>
            {LIFE_STAGES.map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => onChange({ ...filters, lifeStage: stage })}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                  filters.lifeStage === stage
                    ? "bg-[#C86D51] text-white"
                    : "bg-[#FAF8F5] text-[#6E655F] hover:text-[#231F20]"
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        {/* Coat Length */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E655F]">
            Coat Length
          </label>
          <select
            value={filters.coat}
            onChange={(e) =>
              onChange({
                ...filters,
                coat: e.target.value as CoatLength | "all",
              })
            }
            className="w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 py-2 text-sm text-[#231F20] focus:border-[#C86D51] focus:outline-none"
          >
            <option value="all">Any Coat</option>
            {COATS.map((c) => (
              <option key={c} value={c}>
                {c} Hair
              </option>
            ))}
          </select>
        </div>

        {/* Fee Bracket */}
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-[#6E655F]">
            Adoption Fee (AUD)
          </label>
          <select
            value={filters.feeBracket}
            onChange={(e) =>
              onChange({
                ...filters,
                feeBracket: e.target.value as FeeBracket,
              })
            }
            className="tabular-nums w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 py-2 text-sm text-[#231F20] focus:border-[#C86D51] focus:outline-none"
          >
            <option value="all">Any Fee</option>
            <option value="under_100">Under $100</option>
            <option value="100_200">$100 – $200</option>
            <option value="200_350">$200 – $350</option>
            <option value="350_plus">$350+</option>
          </select>
        </div>

        {/* Special Care */}
        <div>
          <label className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#6E655F]">
            <SlidersHorizontal className="h-3 w-3" />
            Special Care
          </label>
          <select
            value={filters.specialCare}
            onChange={(e) =>
              onChange({
                ...filters,
                specialCare: e.target.value as SpecialCareFilter,
              })
            }
            className="w-full rounded-xl border border-[#EAE4DC] bg-[#FAF8F5] px-3 py-2 text-sm text-[#231F20] focus:border-[#C86D51] focus:outline-none"
          >
            <option value="all">All Cats</option>
            <option value="indoor_only">Indoor Only</option>
            <option value="bonded_pair">Bonded Pair</option>
            <option value="special_needs">Special Needs / FIV+</option>
          </select>
        </div>
      </div>
    </section>
  );
}
