"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ToastNotification() {
  const { toastMessage, toastType, dismissToast } = useStore();

  if (!toastMessage) return null;

  const Icon =
    toastType === "warning"
      ? AlertTriangle
      : toastType === "info"
      ? Info
      : CheckCircle2;

  const iconClass =
    toastType === "warning"
      ? "text-warning-container"
      : toastType === "info"
      ? "text-light-on-primary-container"
      : "text-success-container";

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 max-w-sm rounded border border-light-primary-container bg-light-primary text-light-on-primary px-4 py-3 shadow-card flex items-center gap-3"
    >
      <Icon className={`w-4 h-4 shrink-0 ${iconClass}`} aria-hidden="true" />
      <span className="font-label text-label-md flex-1">{toastMessage}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="p-0.5 text-light-on-primary-container hover:text-light-on-primary"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
