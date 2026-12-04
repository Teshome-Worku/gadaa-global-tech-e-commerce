"use client";

import { RotateCcw, SearchX } from "lucide-react";

interface EmptySearchResultsProps {
  searchQuery: string;
  onClearFilters: () => void;
}

export function EmptySearchResults({
  searchQuery,
  onClearFilters,
}: EmptySearchResultsProps) {
  return (
    <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-6 py-12 text-center flex flex-col items-center gap-4">
      <div className="w-14 h-14 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-secondary">
        <SearchX className="w-7 h-7" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1.5 max-w-md">
        <h2 className="font-headline text-title-lg text-light-on-surface">
          No matching hardware found
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant">
          {searchQuery.trim()
            ? `No sample products matched "${searchQuery.trim()}" with your current filters.`
            : "No sample products match this combination of price, category, brand, or specification filters."}
        </p>
      </div>
      <button
        type="button"
        onClick={onClearFilters}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-light-secondary text-light-on-secondary hover:bg-light-secondary-container font-label text-label-lg transition-colors duration-state-change"
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
        <span>Clear All Filters</span>
      </button>
    </div>
  );
}
