import type { ReactNode } from "react";
import { REQUEST_STATUS_META, type RequestStatus } from "@/domain/requests";

const STATUS_BADGE_CONFIG: Readonly<
  Record<RequestStatus, { classes: string; icon: ReactNode }>
> = {
  pending: {
    classes: "border-amber-400/70 bg-amber-50 text-amber-950",
    icon: (
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="7.5" />
        <path strokeLinecap="round" d="M10 6v4l2.5 1.5" />
      </svg>
    ),
  },
  confirmed: {
    classes: "border-emerald/50 bg-surface-soft text-forest",
    icon: (
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 10.5l3 3 7-7"
        />
      </svg>
    ),
  },
  declined: {
    classes: "border-red-400/70 bg-red-50 text-red-900",
    icon: (
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path strokeLinecap="round" d="M6 6l8 8M14 6l-8 8" />
      </svg>
    ),
  },
  queued_offline: {
    classes: "border-slate-400/70 bg-slate-100 text-slate-900",
    icon: (
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 13a4 4 0 0 1 1.2-7.8A5 5 0 0 1 15 6.5a3.5 3.5 0 0 1 .5 6.9M10 11v6m0 0l-2-2m2 2l2-2"
        />
      </svg>
    ),
  },
  sync_failed: {
    classes: "border-red-400/70 bg-red-50 text-red-900",
    icon: (
      <svg
        viewBox="0 0 20 20"
        className="h-3.5 w-3.5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M10 6v4.5m0 3h.01M10 2.5l7.5 13.5h-15L10 2.5Z"
        />
      </svg>
    ),
  },
};

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const meta = REQUEST_STATUS_META[status];
  const config = STATUS_BADGE_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${config.classes}`}
    >
      {config.icon}
      <span>{meta.label}</span>
    </span>
  );
}
