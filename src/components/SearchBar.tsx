"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, X } from "lucide-react";
import { formatEtb, type CatalogProduct } from "@/lib/types/catalog";
import { CircularSpinner } from "@/components/ui/LoadingIndicators";

interface SearchBarProps {
  placeholder?: string;
  compact?: boolean;
}

export function SearchBar({
  placeholder = "Search laptops, smartphones, printers...",
  compact = false,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [matches, setMatches] = useState<CatalogProduct[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) {
      setMatches([]);
      setSearching(false);
      return;
    }

    setSearching(true);
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}&limit=6`,
          { signal: controller.signal }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { items?: CatalogProduct[] };
        setMatches(data.items ?? []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setMatches([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 160);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmed]);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    router.push(`/products?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center w-full">
        <label className="sr-only" htmlFor={compact ? "mobile-search" : "desktop-search"}>
          Search products
        </label>
        <Search
          className="w-[18px] h-[18px] text-light-outline absolute left-3 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id={compact ? "mobile-search" : "desktop-search"}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            if (trimmed.length >= 2) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          className={`w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-9 ${
            searching ? "pr-16" : "pr-9"
          } ${
            compact ? "py-2 text-body-sm" : "py-2.5 text-body-md"
          } font-body text-light-on-surface placeholder:text-light-outline focus:bg-light-surface-container-lowest focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary transition-colors duration-state-change ease-state-change`}
        />
        {searching && (
          <span className="absolute right-9 text-light-secondary pointer-events-none inline-flex items-center">
            <CircularSpinner size="xs" label="Searching catalog" />
          </span>
        )}
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2.5 p-1 rounded text-light-on-surface-variant hover:text-light-on-surface"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </form>

      {open && trimmed.length >= 2 && (
        <div
          role="listbox"
          aria-label="Search suggestions"
          className="absolute left-0 right-0 top-full mt-1.5 z-50 rounded border border-light-outline-variant bg-light-surface-container-lowest shadow-card overflow-hidden"
        >
          {searching && matches.length === 0 ? (
            <div className="divide-y divide-light-surface-container animate-pulse" aria-busy="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="flex items-center gap-3 px-3 py-2.5">
                  <div className="w-11 h-11 rounded-sm bg-light-surface-container shrink-0" />
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="h-3.5 w-3/4 rounded bg-light-surface-container" />
                    <div className="h-3 w-1/2 rounded bg-light-surface-container-low" />
                  </div>
                  <div className="h-4 w-16 rounded bg-light-surface-container shrink-0" />
                </div>
              ))}
            </div>
          ) : matches.length > 0 ? (
            <div className="divide-y divide-light-surface-container">
              {matches.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  <div className="w-11 h-11 rounded-sm bg-light-surface-container-low border border-light-surface-container overflow-hidden shrink-0 relative">
                    <Image
                      src={product.image}
                      alt={product.imageAlt}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-headline text-title-sm text-light-on-surface truncate">
                      {product.name}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                      {product.brand} • {product.categoryLabel}
                    </p>
                  </div>
                  <span className="font-mono text-mono-sm text-light-primary tabular-nums shrink-0">
                    {formatEtb(product.price)}
                  </span>
                </Link>
              ))}
              <Link
                href={`/products?q=${encodeURIComponent(query.trim())}`}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-3 py-2.5 bg-light-surface-container-low text-light-secondary font-label text-label-md hover:bg-light-surface-container transition-colors duration-state-change"
              >
                <span>View all results for &ldquo;{query.trim()}&rdquo;</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="px-4 py-4 text-center">
              <p className="font-body text-body-sm text-light-on-surface-variant">
                No matching featured items for &ldquo;{query.trim()}&rdquo;.
              </p>
              <Link
                href="/products"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 mt-1.5 font-label text-label-md text-light-secondary hover:underline"
              >
                <span>Browse All {248} Products</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
