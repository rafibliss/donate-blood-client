"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

interface DonationRequestItem {
  _id: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  status: string;
}

export default function DonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const res = await apiFetch<{
          success?: boolean;
          data?: DonationRequestItem[];
        }>("/api/donation-requests/public", { skipAuth: true });
        if (!active) return;
        const list = Array.isArray(res) ? res : (res?.data ?? []);
        setRequests(list.filter((item) => item.status === "pending"));
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load donation requests."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Pending Donation Requests
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Urgent blood requests currently awaiting a donor.
        </p>
      </div>

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-48 animate-pulse rounded-2xl border border-border bg-surface"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-accent/20 bg-accent-soft p-6 text-sm text-accent"
        >
          {error}
        </div>
      ) : requests.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-foreground">
            No pending donation requests right now.
          </p>
          <p className="mt-1 text-xs text-muted">
            Check back soon or search for donors directly.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map((req) => (
            <article
              key={req._id}
              className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-base font-semibold text-foreground">
                    {req.recipientName}
                  </h2>
                  <span className="inline-flex shrink-0 items-center rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent">
                    {req.bloodGroup}
                  </span>
                </div>

                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Location</dt>
                    <dd className="text-right font-medium text-foreground">
                      {req.recipientUpazila}, {req.recipientDistrict}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Date</dt>
                    <dd className="font-medium text-foreground">
                      {req.donationDate}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted">Time</dt>
                    <dd className="font-medium text-foreground">
                      {req.donationTime}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6">
                <Link
                  href={`/donation-requests/${req._id}`}
                  className="inline-flex h-10 w-full items-center justify-center rounded-full border border-border bg-background text-sm font-medium text-foreground transition-colors hover:border-accent hover:bg-accent hover:text-white"
                >
                  View
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
