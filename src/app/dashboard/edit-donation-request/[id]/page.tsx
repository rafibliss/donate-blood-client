"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import type { DonationRequestItem } from "@/components/dashboard/types";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function EditDonationRequestContent() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();
  const [item, setItem] = useState<DonationRequestItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await apiFetch<{
          success?: boolean;
          data?: DonationRequestItem;
        }>(`/api/donation-requests/${id}`);
        const data = res?.data ?? (res as unknown as DonationRequestItem);
        if (active) setItem(data);
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load donation request.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    if (id) void load();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          Edit Donation Request
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Update the recipient details, hospital, or donation schedule.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-[#E5E5EA] bg-white p-10 text-center text-sm text-[#6E6E73]">
          Loading donation request...
        </div>
      ) : item ? (
        <div className="rounded-2xl border border-[#E5E5EA] bg-white p-6 sm:p-8">
          <DonationRequestForm
            submitLabel="Update Donation Request"
            initialValues={{
              requesterName: item.requesterName ?? user?.name ?? "",
              requesterEmail: item.requesterEmail ?? user?.email ?? "",
              recipientName: item.recipientName ?? "",
              recipientDistrict: item.recipientDistrict ?? "",
              recipientUpazila: item.recipientUpazila ?? "",
              hospitalName: item.hospitalName ?? "",
              fullAddressLine: item.fullAddressLine ?? "",
              bloodGroup: item.bloodGroup ?? "",
              donationDate: item.donationDate ?? "",
              donationTime: item.donationTime ?? "",
              requestMessage: item.requestMessage ?? "",
            }}
            onSubmit={async (values) => {
              await apiFetch(`/api/donation-requests/${id}`, {
                method: "PATCH",
                body: JSON.stringify(values),
              });
              if (user?.role === "admin") {
                router.push("/dashboard/all-blood-donation-request");
              } else {
                router.push("/dashboard/my-donation-requests");
              }
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

export default function EditDonationRequestPage() {
  return (
    <PrivateRoute allowedRoles={["donor", "admin"]}>
      <EditDonationRequestContent />
    </PrivateRoute>
  );
}
