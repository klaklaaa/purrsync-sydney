"use client";

import { useEffect, useMemo, useState } from "react";
import { Cat as CatIcon, RotateCcw, Sparkles } from "lucide-react";
import { CatCard } from "@/components/CatCard";
import { CatDetailDrawer } from "@/components/CatDetailDrawer";
import { FilterBar } from "@/components/FilterBar";
import { MatchmakerQuizModal } from "@/components/MatchmakerQuizModal";
import { SEED_CATS } from "@/data/seedCats";
import {
  DEFAULT_FILTERS,
  filterCats,
  scoreCatsForQuiz,
} from "@/lib/matchmaker";
import type { Cat, CatStatus, FilterState, QuizAnswers } from "@/types/cat";

export default function HomePage() {
  const [cats, setCats] = useState<Cat[]>(SEED_CATS);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<QuizAnswers | null>(null);
  const [selectedCat, setSelectedCat] = useState<Cat | null>(null);

  useEffect(() => {
    fetch("/api/cats")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data?.cats) && data.cats.length > 0) {
          setCats(data.cats);
        }
      })
      .catch(() => {
        // Keep seedCats fallback
      });
  }, []);

  const handleStatusChange = (catId: string, newStatus: CatStatus) => {
    setCats((prev) =>
      prev.map((c) => (c.id === catId ? { ...c, status: newStatus } : c))
    );
  };

  const filteredCats = useMemo(
    () => filterCats(cats, filters),
    [cats, filters]
  );

  const scoredCats = useMemo(() => {
    if (!quizAnswers) return null;
    return scoreCatsForQuiz(filteredCats, quizAnswers);
  }, [filteredCats, quizAnswers]);

  return (
    <div className="min-h-screen bg-[#FAF8F5]">
      {/* Editorial Masthead */}
      <header className="border-b border-[#EAE4DC] bg-white/80 backdrop-blur-xs">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C86D51] text-white">
              <CatIcon className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-editorial text-2xl font-semibold tracking-tight text-[#231F20]">
                PurrSync Sydney
              </h1>
              <p className="text-xs text-[#6E655F]">
                Greater Sydney Cat Adoption Aggregator · Verified Live
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {quizAnswers && (
              <button
                type="button"
                onClick={() => setQuizAnswers(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#EAE4DC] bg-white px-3.5 py-2 text-xs font-medium text-[#6E655F] hover:text-[#231F20]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear Quiz Ranking
              </button>
            )}
            <button
              type="button"
              onClick={() => setQuizOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#3D6B58] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" />
              Find Your Feline Roommate
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-2xl">
          <h2 className="font-editorial text-3xl font-semibold tracking-tight text-[#231F20] sm:text-4xl">
            A calm, honest way to adopt in Sydney.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#6E655F]">
            Every listing is aggregated from PetRescue, Cat Protection Society
            NSW, RSPCA NSW, and vetted community rehomes—then checked live
            before you apply.
          </p>
        </div>

        <FilterBar
          filters={filters}
          onChange={setFilters}
          onReset={() => setFilters(DEFAULT_FILTERS)}
          totalCount={filteredCats.length}
        />

        {/* Results Grid */}
        {filteredCats.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-[#EAE4DC] bg-white p-12 text-center">
            <p className="font-editorial text-xl font-medium text-[#231F20]">
              No cats match those exact filters right now.
            </p>
            <p className="mt-1 text-sm text-[#6E655F]">
              Try broadening your Sydney region or life stage.
            </p>
            <button
              type="button"
              onClick={() => setFilters(DEFAULT_FILTERS)}
              className="mt-4 rounded-xl bg-[#C86D51] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B55D42]"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {scoredCats
              ? scoredCats.map(({ cat, matchScore, matchChips }) => (
                  <CatCard
                    key={cat.id}
                    cat={cat}
                    matchScore={matchScore}
                    matchChips={matchChips}
                    onSelect={setSelectedCat}
                    onStatusChange={handleStatusChange}
                  />
                ))
              : filteredCats.map((cat) => (
                  <CatCard
                    key={cat.id}
                    cat={cat}
                    onSelect={setSelectedCat}
                    onStatusChange={handleStatusChange}
                  />
                ))}
          </div>
        )}
      </main>

      <MatchmakerQuizModal
        isOpen={quizOpen}
        onClose={() => setQuizOpen(false)}
        onComplete={(answers) => setQuizAnswers(answers)}
        onResetRanking={() => setQuizAnswers(null)}
      />

      <CatDetailDrawer
        cat={selectedCat}
        onClose={() => setSelectedCat(null)}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
