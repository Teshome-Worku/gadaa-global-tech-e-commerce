"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FilterAccordionProps {
  title: string;
  activeCount?: number;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function FilterAccordion({
  title,
  activeCount = 0,
  defaultOpen = true,
  children,
}: FilterAccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-light-surface-container py-4 first:pt-0 last:border-b-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-2 text-left group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-secondary rounded-sm"
      >
        <span className="flex items-center gap-2">
          <span className="font-headline text-title-sm text-light-on-surface group-hover:text-light-secondary transition-colors">
            {title}
          </span>
          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-[11px] leading-none tabular-nums">
              {activeCount}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-light-on-surface-variant transition-transform duration-state-change ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && <div className="pt-3">{children}</div>}
    </div>
  );
}
