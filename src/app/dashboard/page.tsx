"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import DonationRequestTable from "@/components/dashboard/DonationRequestTable";
import type {
  DonationRequestItem,
  DonationStatus,
} from "@/components/dashboard/types";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

interface StatsData {
  totalUsers: number;
  totalFunding: number;
  totalRequests: number;
}

export default function DashboardHomePage() {
  const { user } = useAuth();
  const [recentRequests, setRecentRequests] = useState<DonationRequestItem[]>([]);
  const [stats, setStats] = useState<StatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAdminOrVolunteer = user?.role === "admin" || user?.role === "volunteer";

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      if (isAdminOrVolunteer) {
        const res = await apiFetch<{ success?: boolean; data?: StatsData }>(
          "/api/dashboard/stats"
        );
        const data = res?.data ?? (res as unknown as StatsData);
        setStats({
          totalUsers: data?.totalUsers ?? 0,
          totalFunding: data?.totalFunding ?? 0,
          totalRequests: data?.totalRequests ?? 0,
        });
      } else {
        const res = await apiFetch<{
          success?: boolean;
          data?: DonationRequestItem[];
        }>("/api/donation-requests/my?page=1&limit=3");
        const list = Array.isArray(res?.data) ? res.data : [];
        setRecentRequests(list.slice(0, 3));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [user, isAdminOrVolunteer]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleStatusChange = async (
    id: string,
    status: Extract<DonationStatus, "done" | "canceled">
  ) => {
    await apiFetch(`/api/donation-requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    await loadData();
  };

  const handleDelete = async (id: string) => {
    await apiFetch(`/api/donation-requests/${id}`, {
      method: "DELETE",
    });
    await loadData();
  };

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
          Welcome back, {user?.name ?? "there"}
        </h1>
        <p className="mt-1.5 text-sm text-[#6E6E73]">
          {isAdminOrVolunteer
            ? "Here is an overview of platform activity and donation requests."
            : "Manage your profile and track your recent blood donation requests."}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E5E5EA] bg-white p-10 text-center text-sm text-[#6E6E73]">
          Loading dashboard...
        </div>
      ) : isAdminOrVolunteer ? (
        <div className="grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#E5E5EA] bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#C81E1E]">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
              {stats?.totalUsers ?? 0}
            </p>
            <p className="mt-1 text-sm text-[#6E6E73]">Total Users (Donors)</p>
          </div>

          <div className="rounded-2xl border border-[#E5E5EA] bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#C81E1E]">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
              $
              {(stats?.totalFunding ?? 0).toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </p>
            <p className="mt-1 text-sm text-[#6E6E73]">Total Funding</p>
          </div>

          <div className="rounded-2xl border border-[#E5E5EA] bg-white p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FEF2F2] text-[#C81E1E]">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight text-[#1D1D1F]">
              {stats?.totalRequests ?? 0}
            </p>
            <p className="mt-1 text-sm text-[#6E6E73]">Total Blood Donation Requests</p>
          </div>
        </div>
      ) : (
        recentRequests.length > 0 && (
          <section className="overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white">
            <div className="flex flex-col items-start justify-between gap-3 border-b border-[#E5E5EA] px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1F]">
                  Recent Donation Requests
                </h2>
                <p className="text-xs text-[#6E6E73]">
                  Your latest 3 blood donation requests
                </p>
              </div>
              <Link
                href="/dashboard/my-donation-requests"
                className="rounded-lg bg-[#C81E1E] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#991B1B]"
              >
                View my all request
              </Link>
            </div>

            <DonationRequestTable
              requests={recentRequests}
              canEditAndDelete={true}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
            />
          </section>
        )
      )}
    </div>
  );
}
