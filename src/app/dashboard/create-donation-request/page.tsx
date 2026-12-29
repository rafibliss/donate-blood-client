"use client";

import { useRouter } from "next/navigation";
import DonationRequestForm from "@/components/dashboard/DonationRequestForm";
import PrivateRoute from "@/components/PrivateRoute";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function CreateDonationRequestContent() {
  const { user } = useAuth();
  const router = useRouter();
  const isBlocked = user?.status === "blocked";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
          Create Donation Request
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Submit a new blood donation request. New requests start with status{" "}
          <span className="font-medium text-[#1D1D1F]">pending</span>.
        </p>
      </div>

      {isBlocked && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3.5 text-sm text-[#C81E1E]">
          Your account is currently <strong>blocked</strong>. You cannot create new
          blood donation requests until an administrator unblocks your account.
        </div>
      )}

      <div className="rounded-2xl border border-[#E5E5EA] bg-white p-6 sm:p-8">
        <DonationRequestForm
          disabled={isBlocked}
          submitLabel="Request Donation"
          initialValues={{
            requesterName: user?.name ?? "",
            requesterEmail: user?.email ?? "",
            recipientName: "",
            recipientDistrict: "",
            recipientUpazila: "",
            hospitalName: "",
            fullAddressLine: "",
            bloodGroup: "",
            donationDate: "",
            donationTime: "",
            requestMessage: "",
          }}
          onSubmit={async (values) => {
            await apiFetch("/api/donation-requests", {
              method: "POST",
              body: JSON.stringify(values),
            });
            router.push("/dashboard/my-donation-requests");
          }}
        />
      </div>
    </div>
  );
}

export default function CreateDonationRequestPage() {
  return (
    <PrivateRoute allowedRoles={["donor"]}>
      <CreateDonationRequestContent />
    </PrivateRoute>
  );
}
