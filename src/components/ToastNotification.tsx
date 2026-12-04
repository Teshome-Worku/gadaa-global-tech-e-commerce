"use client";

import { CheckCircle2, X } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function ToastNotification() {
  const { toastMessage, dismissToast } = useStore();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 max-w-sm rounded border border-light-primary-container bg-light-primary text-light-on-primary px-4 py-3 shadow-card flex items-center gap-3"
    >
      <CheckCircle2
        className="w-4 h-4 text-success-container shrink-0"
        aria-hidden="true"
      />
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
