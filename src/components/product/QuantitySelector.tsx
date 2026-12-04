"use client";

import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  quantity: number;
  onChange: React.Dispatch<React.SetStateAction<number>>;
  disabled?: boolean;
  min?: number;
  max?: number;
}

export function QuantitySelector({
  quantity,
  onChange,
  disabled = false,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  const handleDecrement = () => {
    if (disabled) return;
    onChange((prev) => Math.max(min, prev - 1));
  };

  const handleIncrement = () => {
    if (disabled) return;
    onChange((prev) => Math.min(max, prev + 1));
  };

  return (
    <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest h-11 overflow-hidden">
      <button
        type="button"
        onClick={handleDecrement}
        disabled={disabled || quantity <= min}
        aria-label="Decrease quantity"
        className="w-11 h-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
      >
        <Minus className="w-4 h-4" aria-hidden="true" />
      </button>

      <span
        role="status"
        aria-live="polite"
        aria-label={`Quantity ${quantity}`}
        className="min-w-[2.75rem] px-2 text-center font-mono text-mono-md font-semibold tabular-nums text-light-on-surface select-none border-x border-light-surface-container"
      >
        {quantity}
      </span>

      <button
        type="button"
        onClick={handleIncrement}
        disabled={disabled || quantity >= max}
        aria-label="Increase quantity"
        className="w-11 h-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors duration-state-change"
      >
        <Plus className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
