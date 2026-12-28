"use client";

import { CONSENT_OPEN_EVENT } from "@/lib/consent";

export default function ConsentButton({ label, className }: { label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
      className={className ?? "text-slate-500 hover:text-slate-300 transition-colors"}
    >
      {label}
    </button>
  );
}
