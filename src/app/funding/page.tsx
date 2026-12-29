"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Pagination from "@/components/dashboard/Pagination";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";

interface FundingItem {
  _id: string;
  userName: string;
  amount: number;
  paidAt?: string;
  createdAt?: string;
}

interface PaginationData {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface FundingListResponse {
  success?: boolean;
  data?: FundingItem[];
  pagination?: PaginationData;
}

function formatAmount(amount: number): string {
  return `$${Number(amount || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatDate(dateString?: string): string {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function FundingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [items, setItems] = useState<FundingItem[]>([]);
  const [pagination, setPagination] = useState<PaginationData | null>(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [banner, setBanner] = useState<{
    type: "success" | "canceled" | "error";
    message: string;
  } | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [amountInput, setAmountInput] = useState("");
  const [modalError, setModalError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const confirmAttemptedRef = useRef<string | null>(null);

  const loadFundings = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<FundingListResponse>(
        `/api/funding?page=${targetPage}&limit=10`
      );
      setItems(Array.isArray(res?.data) ? res.data : []);
      setPagination(res?.pagination ?? null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load funding records."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFundings(page);
  }, [loadFundings, page]);

  useEffect(() => {
    const status = searchParams.get("status");
    const sessionId = searchParams.get("session_id");

    if (status === "canceled") {
      setBanner({
        type: "canceled",
        message: "Payment was canceled. You were not charged.",
      });
      router.replace("/funding");
      return;
    }

    if (status === "success" && sessionId) {
      if (confirmAttemptedRef.current === sessionId) return;
      confirmAttemptedRef.current = sessionId;

      void (async () => {
        try {
          await apiFetch("/api/funding/confirm", {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          });
          setBanner({
            type: "success",
            message: "Thank you! Your funding contribution has been confirmed.",
          });
          setPage(1);
          await loadFundings(1);
        } catch (err) {
          setBanner({
            type: "error",
            message:
              err instanceof Error
                ? err.message
                : "Could not verify payment status.",
          });
        } finally {
          router.replace("/funding");
        }
      })();
    }
  }, [searchParams, router, loadFundings]);

  const handleOpenModal = () => {
    setAmountInput("");
    setModalError(null);
    setModalOpen(true);
  };

  const handleProceedToPay = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const numericAmount = Number(amountInput);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setModalError("Please enter a valid positive amount.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch<{ success?: boolean; url?: string }>(
        "/api/funding/create-checkout-session",
        {
          method: "POST",
          body: JSON.stringify({ amount: numericAmount }),
        }
      );

      if (!res?.url) {
        throw new Error("Could not start Stripe Checkout session.");
      }

      window.location.href = res.url;
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Failed to initiate payment."
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F] sm:text-3xl">
              Funding
            </h1>
            <p className="mt-1.5 text-sm text-[#6E6E73]">
              Support blood donation drives and community awareness.
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenModal}
            className="rounded-lg bg-[#C81E1E] px-5 py-2.5 text-sm font-medium text-white transition hover:bg-[#991B1B]"
          >
            Give Fund
          </button>
        </div>

        {banner && (
          <div
            className={`mt-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
              banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : banner.type === "error"
                  ? "border-red-200 bg-[#FEF2F2] text-[#C81E1E]"
                  : "border-[#E5E5EA] bg-white text-[#6E6E73]"
            }`}
          >
            <span>{banner.message}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="ml-4 text-xs font-medium opacity-70 transition hover:opacity-100"
            >
              Dismiss
            </button>
          </div>
        )}

        {error && (
          <div className="mt-6 rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
            {error}
          </div>
        )}

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white">
          <div className="border-b border-[#E5E5EA] px-5 py-4">
            <h2 className="text-base font-semibold text-[#1D1D1F]">
              Recent Contributions
            </h2>
          </div>

          {loading ? (
            <div className="p-10 text-center text-sm text-[#6E6E73]">
              Loading funding records...
            </div>
          ) : items.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#6E6E73]">
              No funding contributions yet. Be the first to support.
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5E5EA] bg-[#FAFAFA] text-xs font-medium uppercase tracking-wide text-[#6E6E73]">
                      <th className="px-5 py-3">Donor Name</th>
                      <th className="px-5 py-3">Fund Amount</th>
                      <th className="px-5 py-3">Funding Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E5EA]">
                    {items.map((item) => (
                      <tr key={item._id} className="transition hover:bg-[#FAFAFA]">
                        <td className="px-5 py-3.5 font-medium text-[#1D1D1F]">
                          {item.userName}
                        </td>
                        <td className="px-5 py-3.5 font-medium text-[#1D1D1F]">
                          {formatAmount(item.amount)}
                        </td>
                        <td className="px-5 py-3.5 text-[#6E6E73]">
                          {formatDate(item.paidAt ?? item.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {pagination && pagination.totalPages > 1 && (
                <Pagination
                  page={pagination.page}
                  totalPages={pagination.totalPages}
                  onPageChange={setPage}
                />
              )}
            </>
          )}
        </section>
      </main>

      <Footer />

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="give-fund-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5E5EA] bg-white p-6 shadow-sm">
            <h2
              id="give-fund-title"
              className="text-lg font-semibold text-[#1D1D1F]"
            >
              Give Fund
            </h2>
            <p className="mt-1 text-sm text-[#6E6E73]">
              Enter the amount (USD) you would like to contribute via Stripe.
            </p>

            <form onSubmit={handleProceedToPay} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="fund-amount"
                  className="block text-sm font-medium text-[#1D1D1F]"
                >
                  Amount (USD)
                </label>
                <input
                  id="fund-amount"
                  type="number"
                  min="0.5"
                  step="0.01"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="25.00"
                  className="mt-1.5 w-full rounded-lg border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] outline-none transition focus:border-[#C81E1E]"
                />
              </div>

              {modalError && (
                <div className="rounded-lg border border-red-200 bg-[#FEF2F2] px-3 py-2 text-xs text-[#C81E1E]">
                  {modalError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={submitting}
                  className="rounded-lg border border-[#E5E5EA] bg-white px-4 py-2 text-sm font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-[#C81E1E] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#991B1B] disabled:opacity-50"
                >
                  {submitting ? "Redirecting..." : "Proceed to Pay"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function FundingPage() {
  return (
    <PrivateRoute>
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#F5F5F7] text-sm text-[#6E6E73]">
            Loading...
          </div>
        }
      >
        <FundingContent />
      </Suspense>
    </PrivateRoute>
  );
}
