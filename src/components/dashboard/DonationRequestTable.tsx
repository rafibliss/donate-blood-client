"use client";

import Link from "next/link";
import { useState } from "react";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import StatusBadge from "./StatusBadge";
import type { DonationRequestItem, DonationStatus } from "./types";

interface DonationRequestTableProps {
  requests: DonationRequestItem[];
  canEditAndDelete: boolean;
  onStatusChange: (id: string, status: Extract<DonationStatus, "done" | "canceled">) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
  emptyMessage?: string;
}

export default function DonationRequestTable({
  requests,
  canEditAndDelete,
  onStatusChange,
  onDelete,
  emptyMessage = "No donation requests found.",
}: DonationRequestTableProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DonationRequestItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleStatus = async (
    id: string,
    status: Extract<DonationStatus, "done" | "canceled">
  ) => {
    setBusyId(id);
    try {
      await onStatusChange(id, status);
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !onDelete) return;
    const id = deleteTarget._id ?? deleteTarget.id ?? "";
    setIsDeleting(true);
    try {
      await onDelete(id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (requests.length === 0) {
    return (
      <div className="px-6 py-12 text-center text-sm text-[#6E6E73]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-[#E5E5EA] bg-[#FAFAFA] text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
              <th className="px-4 py-3">Recipient</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Blood</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Donor Info</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E5EA] bg-white">
            {requests.map((req) => {
              const id = req._id ?? req.id ?? "";
              const isInProgress = req.status === "inprogress";
              const isBusy = busyId === id;

              return (
                <tr key={id} className="transition hover:bg-[#FAFAFA]">
                  <td className="px-4 py-3.5 font-medium text-[#1D1D1F]">
                    {req.recipientName}
                  </td>
                  <td className="px-4 py-3.5 text-[#6E6E73]">
                    {req.recipientDistrict}, {req.recipientUpazila}
                  </td>
                  <td className="px-4 py-3.5 text-[#1D1D1F]">{req.donationDate}</td>
                  <td className="px-4 py-3.5 text-[#6E6E73]">{req.donationTime}</td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex rounded-md bg-[#FEF2F2] px-2 py-0.5 text-xs font-semibold text-[#C81E1E]">
                      {req.bloodGroup}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-4 py-3.5 text-xs text-[#6E6E73]">
                    {isInProgress && (req.donorName || req.donorEmail) ? (
                      <div>
                        <p className="font-medium text-[#1D1D1F]">
                          {req.donorName ?? "Donor"}
                        </p>
                        {req.donorEmail && <p>{req.donorEmail}</p>}
                      </div>
                    ) : (
                      <span className="text-[#A1A1A6]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {isInProgress && (
                        <>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleStatus(id, "done")}
                            className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-50"
                          >
                            Done
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleStatus(id, "canceled")}
                            className="rounded-md border border-neutral-200 bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 transition hover:bg-neutral-200 disabled:opacity-50"
                          >
                            Cancel
                          </button>
                        </>
                      )}

                      <Link
                        href={`/donation-requests/${id}`}
                        className="rounded-md border border-[#E5E5EA] bg-white px-2.5 py-1 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
                      >
                        View
                      </Link>

                      {canEditAndDelete && (
                        <>
                          <Link
                            href={`/dashboard/edit-donation-request/${id}`}
                            className="rounded-md border border-[#E5E5EA] bg-white px-2.5 py-1 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
                          >
                            Edit
                          </Link>
                          {onDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(req)}
                              className="rounded-md border border-red-200 bg-[#FEF2F2] px-2.5 py-1 text-xs font-medium text-[#C81E1E] transition hover:bg-red-100"
                            >
                              Delete
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete donation request?"
        description={
          deleteTarget
            ? `Are you sure you want to delete the request for ${deleteTarget.recipientName}? This cannot be undone.`
            : undefined
        }
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => void handleConfirmDelete()}
      />
    </>
  );
}
