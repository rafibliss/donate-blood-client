"use client";

import { useMemo, useState } from "react";
import { BD_LOCATIONS } from "@/lib/bd-locations";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;

export interface DonationRequestFormValues {
  requesterName: string;
  requesterEmail: string;
  recipientName: string;
  recipientDistrict: string;
  recipientUpazila: string;
  hospitalName: string;
  fullAddressLine: string;
  bloodGroup: string;
  donationDate: string;
  donationTime: string;
  requestMessage: string;
}

interface DonationRequestFormProps {
  initialValues: DonationRequestFormValues;
  submitLabel: string;
  disabled?: boolean;
  onSubmit: (values: Omit<DonationRequestFormValues, "requesterName" | "requesterEmail">) => Promise<void>;
}

export default function DonationRequestForm({
  initialValues,
  submitLabel,
  disabled = false,
  onSubmit,
}: DonationRequestFormProps) {
  const [form, setForm] = useState<DonationRequestFormValues>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const upazilas = useMemo(() => {
    const found = BD_LOCATIONS.find((d) => d.name === form.recipientDistrict);
    return found?.upazilas ?? [];
  }, [form.recipientDistrict]);

  const handleDistrictChange = (district: string) => {
    setForm((prev) => ({
      ...prev,
      recipientDistrict: district,
      recipientUpazila: "",
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (disabled || submitting) return;

    setError(null);
    setSubmitting(true);
    try {
      await onSubmit({
        recipientName: form.recipientName.trim(),
        recipientDistrict: form.recipientDistrict,
        recipientUpazila: form.recipientUpazila,
        hospitalName: form.hospitalName.trim(),
        fullAddressLine: form.fullAddressLine.trim(),
        bloodGroup: form.bloodGroup,
        donationDate: form.donationDate,
        donationTime: form.donationTime,
        requestMessage: form.requestMessage.trim(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save donation request.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] outline-none transition focus:border-[#C81E1E] focus:ring-2 focus:ring-[#C81E1E]/15 disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#6E6E73]";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Requester Name (Read-only)
          </label>
          <input
            type="text"
            value={form.requesterName}
            readOnly
            disabled
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Requester Email (Read-only)
          </label>
          <input
            type="email"
            value={form.requesterEmail}
            readOnly
            disabled
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Recipient Name *
          </label>
          <input
            type="text"
            required
            disabled={disabled}
            value={form.recipientName}
            onChange={(e) => setForm({ ...form, recipientName: e.target.value })}
            placeholder="e.g. Rahim Uddin"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Blood Group *
          </label>
          <select
            required
            disabled={disabled}
            value={form.bloodGroup}
            onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
            className={inputClass}
          >
            <option value="">Select blood group</option>
            {BLOOD_GROUPS.map((bg) => (
              <option key={bg} value={bg}>
                {bg}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Recipient District *
          </label>
          <select
            required
            disabled={disabled}
            value={form.recipientDistrict}
            onChange={(e) => handleDistrictChange(e.target.value)}
            className={inputClass}
          >
            <option value="">Select district</option>
            {BD_LOCATIONS.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Recipient Upazila *
          </label>
          <select
            required
            disabled={disabled || !form.recipientDistrict}
            value={form.recipientUpazila}
            onChange={(e) => setForm({ ...form, recipientUpazila: e.target.value })}
            className={inputClass}
          >
            <option value="">Select upazila</option>
            {upazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Hospital Name *
          </label>
          <input
            type="text"
            required
            disabled={disabled}
            value={form.hospitalName}
            onChange={(e) => setForm({ ...form, hospitalName: e.target.value })}
            placeholder="e.g. Dhaka Medical College Hospital"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Full Address Line *
          </label>
          <input
            type="text"
            required
            disabled={disabled}
            value={form.fullAddressLine}
            onChange={(e) => setForm({ ...form, fullAddressLine: e.target.value })}
            placeholder="e.g. Zahir Raihan Rd, Dhaka"
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Donation Date *
          </label>
          <input
            type="date"
            required
            disabled={disabled}
            value={form.donationDate}
            onChange={(e) => setForm({ ...form, donationDate: e.target.value })}
            className={inputClass}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#6E6E73]">
            Donation Time *
          </label>
          <input
            type="time"
            required
            disabled={disabled}
            value={form.donationTime}
            onChange={(e) => setForm({ ...form, donationTime: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-[#6E6E73]">
          Request Message *
        </label>
        <textarea
          rows={4}
          required
          disabled={disabled}
          value={form.requestMessage}
          onChange={(e) => setForm({ ...form, requestMessage: e.target.value })}
          placeholder="Explain why blood is needed and any ward/contact instructions..."
          className={inputClass}
        />
      </div>

      <div className="flex items-center justify-end">
        <button
          type="submit"
          disabled={disabled || submitting}
          className="rounded-xl bg-[#C81E1E] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
