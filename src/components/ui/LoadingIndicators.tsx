import { Loader2 } from "lucide-react";

interface CircularSpinnerProps {
  size?: "xs" | "sm" | "md" | "lg";
  label?: string;
  className?: string;
}

const SIZE_MAP = {
  xs: "w-3.5 h-3.5",
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-8 h-8",
} as const;

export function CircularSpinner({
  size = "sm",
  label = "Loading",
  className = "",
}: CircularSpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center justify-center ${className}`}
    >
      <Loader2
        className={`${SIZE_MAP[size]} animate-spin text-current shrink-0`}
        aria-hidden="true"
      />
      <span className="sr-only">{label}</span>
    </span>
  );
}
