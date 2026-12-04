"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav
      aria-label="Catalog pagination"
      className="pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3 flex-wrap"
    >
      <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
        Page {currentPage} of {totalPages}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary font-label text-label-md transition-colors disabled:opacity-45 disabled:pointer-events-none"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        {pages.map((page) => {
          const isCurrent = page === currentPage;
          return (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={isCurrent ? "page" : undefined}
              className={`min-w-[38px] h-9 px-2.5 rounded border font-mono text-mono-sm tabular-nums transition-colors duration-state-change ${
                isCurrent
                  ? "border-light-secondary bg-light-secondary text-light-on-secondary"
                  : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary"
              }`}
            >
              {page}
            </button>
          );
        })}

        <button
          type="button"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-secondary hover:text-light-secondary font-label text-label-md transition-colors disabled:opacity-45 disabled:pointer-events-none"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
