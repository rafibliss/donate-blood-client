"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface DonationRequestDetail {
  _id: string;
  requesterId?: string;
  requesterName?: string;
  requesterEmail?: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddressLine?: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
  status: "pending" | "inprogress" | "done" | "canceled";
  donorName?: string;
  donorEmail?: string;
}

function DonationRequestDetailsContent() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user } = useAuth();

  const [request, setRequest] = useState<DonationRequestDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    async function load() {
      try {
        const res = await apiFetch<{
          success?: boolean;
          data?: DonationRequestDetail;
        }>(`/api/donation-requests/${id}`);
        if (!active) return;
        const detail =
          res && typeof res === "object" && "data" in res && res.data
            ? res.data
            : (res as unknown as DonationRequestDetail);
        setRequest(detail);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load donation request."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleConfirmDonate() {
    if (!id) return;
    setSubmitting(true);
    setActionError(null);

    try {
      const res = await apiFetch<{
        success?: boolean;
        data?: DonationRequestDetail;
      }>(`/api/donation-requests/${id}/donate`, {
        method: "PATCH",
        body: JSON.stringify({
          donorName: user?.name ?? "",
          donorEmail: user?.email ?? "",
        }),
      });
      const updated =
        res && typeof res === "object" && "data" in res && res.data
          ? res.data
          : null;
      if (updated) {
        setRequest(updated);
      } else {
        setRequest((prev) =>
          prev
            ? {
                ...prev,
                status: "inprogress",
                donorName: user?.name,
                donorEmail: user?.email,
              }
            : prev
        );
      }
      setModalOpen(false);
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to confirm donation."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/donation-requests"
        className="mb-6 inline-flex items-center text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        &larr; Back to Donation Requests
      </Link>

      {loading ? (
        <div className="h-72 animate-pulse rounded-2xl border border-border bg-surface" />
      ) : error || !request ? (
        <div
          role="alert"
          className="rounded-2xl border border-accent/20 bg-accent-soft p-6 text-sm text-accent"
        >
          {error ?? "Donation request not found."}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {request.recipientName}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {request.hospitalName} &middot; {request.recipientUpazila},{" "}
                {request.recipientDistrict}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent">
                {request.bloodGroup}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium capitalize text-foreground">
                {request.status}
              </span>
            </div>
          </div>

          <dl className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Donation Date
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {request.donationDate}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Donation Time
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {request.donationTime}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                District
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {request.recipientDistrict}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Upazila
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {request.recipientUpazila}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Full Address
              </dt>
              <dd className="mt-1 text-sm font-medium text-foreground">
                {request.fullAddressLine || "—"}
              </dd>
            </div>
            {request.requesterName && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  Requester Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {request.requesterName}
                </dd>
              </div>
            )}
            {request.requesterEmail && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  Requester Email
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {request.requesterEmail}
                </dd>
              </div>
            )}
            {request.donorName && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  Donor Name
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {request.donorName}
                </dd>
              </div>
            )}
            {request.donorEmail && (
              <div>
                <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                  Donor Email
                </dt>
                <dd className="mt-1 text-sm font-medium text-foreground">
                  {request.donorEmail}
                </dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Request Message
              </dt>
              <dd className="mt-1 whitespace-pre-line text-sm leading-relaxed text-foreground">
                {request.requestMessage}
              </dd>
            </div>
          </dl>

          {request.status === "pending" && (
            <div className="mt-8 border-t border-border pt-6">
              {user &&
              ((request.requesterId && user.id === request.requesterId) ||
                (request.requesterEmail &&
                  user.email.toLowerCase() ===
                    request.requesterEmail.toLowerCase())) ? (
                <p className="text-sm text-muted">This is your own request.</p>
              ) : (
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-8 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Donate
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="donate-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-6">
            <h2
              id="donate-modal-title"
              className="text-lg font-semibold text-foreground"
            >
              Confirm Blood Donation
            </h2>
            <p className="mt-1 text-sm text-muted">
              Confirm your details below to mark this request as in progress.
            </p>

            <div className="mt-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="donor-name"
                  className="text-sm font-medium text-foreground"
                >
                  Donor Name
                </label>
                <input
                  id="donor-name"
                  type="text"
                  readOnly
                  value={user?.name ?? ""}
                  className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-muted"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="donor-email"
                  className="text-sm font-medium text-foreground"
                >
                  Donor Email
                </label>
                <input
                  id="donor-email"
                  type="email"
                  readOnly
                  value={user?.email ?? ""}
                  className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-muted"
                />
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="rounded-xl border border-accent/20 bg-accent-soft px-4 py-2.5 text-sm text-accent"
                >
                  {actionError}
                </div>
              )}

              <div className="mt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="inline-flex h-10 items-center justify-center rounded-full border border-border px-5 text-sm font-medium text-foreground transition-colors hover:bg-background"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void handleConfirmDonate()}
                  disabled={submitting}
                  className="inline-flex h-10 items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
                >
                  {submitting ? "Confirming..." : "Confirm"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function DonationRequestDetailsPage() {
  return (
    <PrivateRoute>
      <DonationRequestDetailsContent />
    </PrivateRoute>
  );
}
