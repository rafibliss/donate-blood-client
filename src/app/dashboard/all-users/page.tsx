"use client";

import { useCallback, useEffect, useState } from "react";
import Pagination from "@/components/dashboard/Pagination";
import type { PaginationMeta } from "@/components/dashboard/types";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import type { UserRole, UserStatus } from "@/lib/auth";

interface AdminUserRow {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  image?: string;
  role: UserRole;
  status: UserStatus;
}

const FILTER_OPTIONS: Array<{ value: "all" | UserStatus; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
];

const PAGE_LIMIT = 10;

function AllUsersContent() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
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
        data?: AdminUserRow[];
        pagination?: Partial<PaginationMeta>;
        meta?: Partial<PaginationMeta>;
      }>(`/api/users?${params.toString()}`);

      const list = Array.isArray(res?.data) ? res.data : [];
      const p = res?.pagination ?? res?.meta;
      setUsers(list);
      setMeta({
        page: p?.page ?? page,
        limit: p?.limit ?? PAGE_LIMIT,
        total: p?.total ?? list.length,
        totalPages:
          p?.totalPages ?? Math.max(1, Math.ceil((p?.total ?? list.length) / PAGE_LIMIT)),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users.");
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    const close = () => setOpenMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, []);

  const handleStatusChange = async (id: string, status: UserStatus) => {
    setBusyId(id);
    setOpenMenuId(null);
    setError(null);
    try {
      await apiFetch(`/api/users/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user status.");
    } finally {
      setBusyId(null);
    }
  };

  const handleRoleChange = async (id: string, role: UserRole) => {
    setBusyId(id);
    setOpenMenuId(null);
    setError(null);
    try {
      await apiFetch(`/api/users/${id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      await loadUsers();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update user role.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          All Users
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Manage registered accounts, access status, and roles.
        </p>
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
            Loading users...
          </div>
        ) : users.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-[#6E6E73]">
            No users found for this filter.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5EA] bg-[#FAFAFA] text-xs font-medium uppercase tracking-wider text-[#6E6E73]">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E5EA] bg-white">
                  {users.map((row) => {
                    const id = row._id ?? row.id ?? row.email;
                    const avatarSrc = row.avatar || row.image || "";
                    const initials = (row.name ?? "U")
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();
                    const isBusy = busyId === id;

                    return (
                      <tr key={id} className="transition hover:bg-[#FAFAFA]">
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-3">
                            {avatarSrc ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={avatarSrc}
                                alt={row.name}
                                className="h-9 w-9 rounded-full border border-[#E5E5EA] object-cover"
                              />
                            ) : (
                              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FEF2F2] text-xs font-semibold text-[#C81E1E]">
                                {initials}
                              </div>
                            )}
                            <span className="font-medium text-[#1D1D1F]">
                              {row.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-[#6E6E73]">{row.email}</td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex rounded-full border border-[#E5E5EA] bg-[#FAFAFA] px-2.5 py-0.5 text-xs font-medium capitalize text-[#1D1D1F]">
                            {row.role}
                          </span>
                        </td>
                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
                              row.status === "blocked"
                                ? "border-red-200 bg-[#FEF2F2] text-[#C81E1E]"
                                : "border-emerald-200 bg-emerald-50 text-emerald-700"
                            }`}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div
                            className="relative inline-block text-left"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                setOpenMenuId((cur) => (cur === id ? null : id))
                              }
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E5E5EA] bg-white text-[#6E6E73] transition hover:bg-[#F5F5F7] hover:text-[#1D1D1F] disabled:opacity-50"
                              aria-label="Open user actions"
                            >
                              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10 6a1.75 1.75 0 110-3.5A1.75 1.75 0 0110 6zm0 5.75a1.75 1.75 0 110-3.5 1.75 1.75 0 010 3.5zm0 5.75a1.75 1.75 0 110-3.5 1.75 1.75 0 010 3.5z" />
                              </svg>
                            </button>

                            {openMenuId === id && (
                              <div className="absolute right-0 z-20 mt-1.5 w-44 rounded-xl border border-[#E5E5EA] bg-white p-1.5 shadow-lg">
                                {row.status === "active" ? (
                                  <button
                                    type="button"
                                    onClick={() => void handleStatusChange(id, "blocked")}
                                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-[#C81E1E] transition hover:bg-[#FEF2F2]"
                                  >
                                    Block
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => void handleStatusChange(id, "active")}
                                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
                                  >
                                    Unblock
                                  </button>
                                )}

                                {row.role !== "volunteer" && (
                                  <button
                                    type="button"
                                    onClick={() => void handleRoleChange(id, "volunteer")}
                                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
                                  >
                                    Make Volunteer
                                  </button>
                                )}

                                {row.role !== "admin" && (
                                  <button
                                    type="button"
                                    onClick={() => void handleRoleChange(id, "admin")}
                                    className="flex w-full items-center rounded-lg px-3 py-2 text-left text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
                                  >
                                    Make Admin
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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

export default function AllUsersPage() {
  return (
    <PrivateRoute allowedRoles={["admin"]}>
      <AllUsersContent />
    </PrivateRoute>
  );
}
