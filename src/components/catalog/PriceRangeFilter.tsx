"use client";

import React from "react";
import {
  PRICE_PRESETS,
  SLIDER_MAX_PRICE,
  SLIDER_MIN_PRICE,
  SLIDER_STEP_PRICE,
  type PricePresetId,
} from "@/lib/productFilters";
import { FilterAccordion } from "./FilterAccordion";

interface PriceRangeFilterProps {
  selectedPreset: PricePresetId | null;
  priceMin: number;
  priceMax: number;
  presetCounts: Record<PricePresetId, number>;
  onSelectPreset: (presetId: PricePresetId | null) => void;
  onChangeCustomRange: (min: number, max: number) => void;
}

export function PriceRangeFilter({
  selectedPreset,
  priceMin,
  priceMax,
  presetCounts,
  onSelectPreset,
  onChangeCustomRange,
}: PriceRangeFilterProps) {
  const isCustomActive =
    selectedPreset === null &&
    (priceMin > SLIDER_MIN_PRICE || priceMax < SLIDER_MAX_PRICE);
  const activeCount = selectedPreset !== null || isCustomActive ? 1 : 0;

  const minPercent =
    ((priceMin - SLIDER_MIN_PRICE) / (SLIDER_MAX_PRICE - SLIDER_MIN_PRICE)) *
    100;
  const maxPercent =
    ((priceMax - SLIDER_MIN_PRICE) / (SLIDER_MAX_PRICE - SLIDER_MIN_PRICE)) *
    100;

  function handleMinInputChange(raw: string) {
    const cleaned = Number(raw.replace(/[^\d]/g, ""));
    if (Number.isNaN(cleaned)) return;
    const clamped = Math.max(
      SLIDER_MIN_PRICE,
      Math.min(cleaned, priceMax - SLIDER_STEP_PRICE)
    );
    onChangeCustomRange(clamped, priceMax);
  }

  function handleMaxInputChange(raw: string) {
    const cleaned = Number(raw.replace(/[^\d]/g, ""));
    if (Number.isNaN(cleaned)) return;
    const clamped = Math.min(
      SLIDER_MAX_PRICE,
      Math.max(cleaned, priceMin + SLIDER_STEP_PRICE)
    );
    onChangeCustomRange(priceMin, clamped);
  }

  return (
    <FilterAccordion title="Price Range (ETB)" activeCount={activeCount}>
      <div className="flex flex-col gap-4">
        {/* Preset Single-Select Radios */}
        <fieldset className="flex flex-col gap-2">
          <legend className="sr-only">Preset ETB price ranges</legend>

          <label className="flex items-center justify-between gap-2 cursor-pointer group">
            <span className="flex items-center gap-2.5 min-w-0">
              <input
                type="radio"
                name="price-preset"
                checked={selectedPreset === null && !isCustomActive}
                onChange={() => onSelectPreset(null)}
                className="w-4 h-4 accent-light-secondary cursor-pointer"
              />
              <span className="font-body text-body-md text-light-on-surface group-hover:text-light-secondary transition-colors">
                Any Price
              </span>
            </span>
          </label>

          {PRICE_PRESETS.map((preset) => {
            const count = presetCounts[preset.id] ?? 0;
            const checked = selectedPreset === preset.id;
            return (
              <label
                key={preset.id}
                className="flex items-center justify-between gap-2 cursor-pointer group"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <input
                    type="radio"
                    name="price-preset"
                    checked={checked}
                    onChange={() => onSelectPreset(preset.id)}
                    className="w-4 h-4 accent-light-secondary cursor-pointer shrink-0"
                  />
                  <span
                    className={`font-body text-body-md truncate transition-colors ${
                      checked
                        ? "text-light-secondary font-medium"
                        : "text-light-on-surface group-hover:text-light-secondary"
                    }`}
                  >
                    {preset.label}
                  </span>
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums shrink-0">
                  {count}
                </span>
              </label>
            );
          })}
        </fieldset>

        {/* Custom Dual-Handle Horizontal Price Slider + Numeric Inputs */}
        <div className="pt-3 border-t border-light-surface-container flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface">
              Custom Range
            </span>
            {(isCustomActive || selectedPreset !== null) && (
              <button
                type="button"
                onClick={() => onSelectPreset(null)}
                className="font-label text-label-sm text-light-secondary hover:underline"
              >
                Reset
              </button>
            )}
          </div>

          {/* Dual-Handle Slider Track */}
          <div className="relative h-6 flex items-center select-none">
            <div className="w-full h-1.5 rounded-full bg-light-surface-container-high relative">
              <div
                className="absolute top-0 bottom-0 rounded-full bg-light-secondary"
                style={{
                  left: `${minPercent}%`,
                  right: `${100 - maxPercent}%`,
                }}
              />
            </div>

            <input
              type="range"
              aria-label="Minimum price slider in ETB"
              min={SLIDER_MIN_PRICE}
              max={SLIDER_MAX_PRICE}
              step={SLIDER_STEP_PRICE}
              value={priceMin}
              onChange={(e) => {
                const nextMin = Math.min(
                  Number(e.target.value),
                  priceMax - SLIDER_STEP_PRICE
                );
                onChangeCustomRange(nextMin, priceMax);
              }}
              className="dual-range-thumb absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-20"
            />
            <input
              type="range"
              aria-label="Maximum price slider in ETB"
              min={SLIDER_MIN_PRICE}
              max={SLIDER_MAX_PRICE}
              step={SLIDER_STEP_PRICE}
              value={priceMax}
              onChange={(e) => {
                const nextMax = Math.max(
                  Number(e.target.value),
                  priceMin + SLIDER_STEP_PRICE
                );
                onChangeCustomRange(priceMin, nextMax);
              }}
              className="dual-range-thumb absolute inset-0 w-full appearance-none bg-transparent pointer-events-none z-30"
            />
          </div>

          {/* Editable Min / Max ETB Boxes */}
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Min (ETB)
              </span>
              <input
                type="number"
                min={SLIDER_MIN_PRICE}
                max={priceMax - SLIDER_STEP_PRICE}
                step={SLIDER_STEP_PRICE}
                value={priceMin}
                onChange={(e) => handleMinInputChange(e.target.value)}
                aria-label="Minimum price in ETB"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Max (ETB)
              </span>
              <input
                type="number"
                min={priceMin + SLIDER_STEP_PRICE}
                max={SLIDER_MAX_PRICE}
                step={SLIDER_STEP_PRICE}
                value={priceMax}
                onChange={(e) => handleMaxInputChange(e.target.value)}
                aria-label="Maximum price in ETB"
                className="w-full rounded-sm border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface tabular-nums focus:border-light-secondary focus:outline-none focus:ring-1 focus:ring-light-secondary"
              />
            </label>
          </div>
        </div>
      </div>
    </FilterAccordion>
  );
}
