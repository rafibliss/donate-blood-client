"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DonationRequestTable from "@/components/dashboard/DonationRequestTable";
import Pagination from "@/components/dashboard/Pagination";
import type {
  DonationRequestItem,
  DonationStatus,
  PaginationMeta,
} from "@/components/dashboard/types";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";

const FILTER_OPTIONS: Array<{ value: "all" | DonationStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In Progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

const PAGE_LIMIT = 10;

function MyDonationRequestsContent() {
  const [requests, setRequests] = useState<DonationRequestItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | DonationStatus>("all");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_LIMIT),
      });
      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const res = await apiFetch<{
        success?: boolean;
        data?: DonationRequestItem[];
        pagination?: Partial<PaginationMeta>;
        meta?: Partial<PaginationMeta>;
      }>(`/api/donation-requests/my?${params.toString()}`);

      const list = Array.isArray(res?.data) ? res.data : [];
      const p = res?.pagination ?? res?.meta;
      setRequests(list);
      setMeta({
        page: p?.page ?? page,
        limit: p?.limit ?? PAGE_LIMIT,
        total: p?.total ?? list.length,
        totalPages: p?.totalPages ?? Math.max(1, Math.ceil((p?.total ?? list.length) / PAGE_LIMIT)),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load donation requests.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const handleStatusChange = async (
    id: string,
    status: Extract<DonationStatus, "done" | "canceled">
  ) => {
    await apiFetch(`/api/donation-requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadRequests();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/donation-requests/${id}`, {
      method: "DELETE",
    });
    await loadRequests();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            My Donation Requests
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            View, filter, and manage all blood donation requests you have created.
          </p>
        </div>
        <Link
          href="/dashboard/create-donation-request"
          className="rounded-xl bg-[#C81E1E] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#991B1B]"
        >
          + Create Request
        </Link>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              setStatusFilter(opt.value);
              setPage(1);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
              statusFilter === opt.value
                ? "border-[#C81E1E] bg-[#C81E1E] text-white"
                : "border-[#E5E5EA] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white">
        {loading ? (
          <div className="px-6 py-12 text-center text-sm text-[#6E6E73]">
            Loading requests...
          </div>
        ) : (
          <>
            <DonationRequestTable
              requests={requests}
              canEditAndDelete={true}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              emptyMessage="You have no donation requests matching this filter."
            />
            <Pagination
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default function MyDonationRequestsPage() {
  return (
    <PrivateRoute allowedRoles={["donor"]}>
      <MyDonationRequestsContent />
    </PrivateRoute>
  );
}
