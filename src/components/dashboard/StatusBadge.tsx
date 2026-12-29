"use client";

import type { DonationStatus } from "./types";

const STATUS_STYLES: Record<DonationStatus, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  inprogress: "bg-sky-50 text-sky-700 border-sky-200",
  done: "bg-emerald-50 text-emerald-700 border-emerald-200",
  canceled: "bg-neutral-100 text-neutral-600 border-neutral-200",
};

const STATUS_LABELS: Record<DonationStatus, string> = {
  pending: "Pending",
  inprogress: "In Progress",
  done: "Done",
  canceled: "Canceled",
};

export default function StatusBadge({ status }: { status: DonationStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[status] ?? STATUS_STYLES.pending}`}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
