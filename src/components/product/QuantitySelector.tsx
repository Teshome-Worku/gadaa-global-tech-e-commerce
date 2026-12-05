"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  onChange: (nextQty: number) => void;
  disabled?: boolean;
  min?: number;
  max?: number;
  compact?: boolean;
  allowZeroRemove?: boolean;
  label?: string;
}

export function QuantitySelector({
  quantity,
  onChange,
  disabled = false,
  min = 1,
  max = 99,
  compact = false,
  allowZeroRemove = false,
  label = "Quantity",
}: QuantitySelectorProps) {
  const [draft, setDraft] = useState(String(quantity));

  useEffect(() => {
    setDraft(String(quantity));
  }, [quantity]);

  const effectiveMin = allowZeroRemove ? 0 : min;

  const commitDraft = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setDraft(String(quantity));
      return;
    }
    const parsed = Number.parseInt(trimmed, 10);
    if (!Number.isFinite(parsed)) {
      setDraft(String(quantity));
      return;
    }
    if (allowZeroRemove && parsed <= 0) {
      onChange(0);
      return;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    setDraft(String(clamped));
    if (clamped !== quantity) {
      onChange(clamped);
    }
  };

  const handleDecrement = () => {
    if (disabled) return;
    if (allowZeroRemove && quantity <= 1) {
      onChange(0);
      return;
    }
    onChange(Math.max(min, quantity - 1));
  };

  const handleIncrement = () => {
    if (disabled) return;
    onChange(Math.min(max, quantity + 1));
  };

  const heightClass = compact ? "h-9" : "h-11";
  const btnWidthClass = compact ? "w-9" : "w-11";

  return (
    <div
      className={`inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest ${heightClass} overflow-hidden`}
    >
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || quantity <= effectiveMin}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={`${btnWidthClass} h-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change`}
      >
        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
      </button>

      <input
        type="number"
        inputMode="numeric"
        min={effectiveMin}
        max={max}
        disabled={disabled}
        value={draft}
        aria-label={label}
        onChange={(e) => {
          const val = e.target.value;
          setDraft(val);
          const parsed = Number.parseInt(val, 10);
          if (Number.isFinite(parsed) && parsed >= min && parsed <= max) {
            onChange(parsed);
          }
        }}
        onBlur={() => commitDraft(draft)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commitDraft(draft);
          }
        }}
        className="w-11 h-full text-center font-mono text-mono-md font-semibold tabular-nums text-light-on-surface bg-transparent border-x border-light-surface-container focus:outline-none focus:bg-light-surface-container-low [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />

      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || quantity >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={`${btnWidthClass} h-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change`}
      >
        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
