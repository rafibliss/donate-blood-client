"use client";

import { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth, type BloodGroup } from "@/lib/auth";
import { BD_LOCATIONS } from "@/lib/bd-locations";
import { uploadImageToImgBB } from "@/lib/imgbb";

const BLOOD_GROUPS: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function ProfilePage() {
  const { user, refreshSession } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState(user?.name ?? "");
  const [avatar, setAvatar] = useState(user?.avatar || user?.image || "");
  const [bloodGroup, setBloodGroup] = useState<string>(user?.bloodGroup ?? "");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [upazila, setUpazila] = useState(user?.upazila ?? "");

  const upazilas = useMemo(() => {
    const found = BD_LOCATIONS.find((d) => d.name === district);
    return found?.upazilas ?? [];
  }, [district]);

  const startEditing = () => {
    setName(user?.name ?? "");
    setAvatar(user?.avatar || user?.image || "");
    setBloodGroup(user?.bloodGroup ?? "");
    setDistrict(user?.district ?? "");
    setUpazila(user?.upazila ?? "");
    setMessage(null);
    setError(null);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setError(null);
    setIsEditing(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const url = await uploadImageToImgBB(file);
      setAvatar(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      await apiFetch("/api/users/me", {
        method: "PATCH",
        body: JSON.stringify({
          name: name.trim(),
          avatar: avatar.trim() || undefined,
          bloodGroup: bloodGroup || undefined,
          district: district || undefined,
          upazila: upazila || undefined,
        }),
      });
      await refreshSession();
      setIsEditing(false);
      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-sm text-[#1D1D1F] outline-none transition focus:border-[#C81E1E] focus:ring-2 focus:ring-[#C81E1E]/15 disabled:cursor-not-allowed disabled:bg-[#F5F5F7] disabled:text-[#6E6E73]";

  const displayAvatar = isEditing ? avatar : user?.avatar || user?.image || "";
  const initials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">
            My Profile
          </h1>
          <p className="mt-1 text-sm text-[#6E6E73]">
            View and update your personal details.
          </p>
        </div>

        {!isEditing ? (
          <button
            type="button"
            onClick={startEditing}
            className="rounded-xl bg-[#C81E1E] px-5 py-2 text-sm font-medium text-white transition hover:bg-[#991B1B]"
          >
            Edit
          </button>
        ) : (
          <button
            type="button"
            onClick={cancelEditing}
            className="rounded-xl border border-[#E5E5EA] bg-white px-5 py-2 text-sm font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]"
          >
            Cancel
          </button>
        )}
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-4 py-3 text-sm text-[#C81E1E]">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E5E5EA] bg-white p-6 sm:p-8"
      >
        <div className="flex flex-col items-start gap-5 border-b border-[#E5E5EA] pb-6 sm:flex-row sm:items-center">
          {displayAvatar ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={displayAvatar}
              alt={user?.name ?? "Avatar"}
              className="h-20 w-20 rounded-full border border-[#E5E5EA] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#FEF2F2] text-xl font-semibold text-[#C81E1E]">
              {initials}
            </div>
          )}

          <div>
            <p className="text-base font-semibold text-[#1D1D1F]">
              {user?.name}
            </p>
            <p className="text-sm text-[#6E6E73]">{user?.email}</p>
            {isEditing && (
              <div className="mt-3">
                <label className="inline-flex cursor-pointer items-center rounded-lg border border-[#E5E5EA] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7]">
                  {uploading ? "Uploading..." : "Upload new avatar"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => void handleAvatarUpload(e)}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
              </div>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-[#6E6E73]">
              Name
            </label>
            <input
              type="text"
              required
              disabled={!isEditing}
              value={isEditing ? name : user?.name ?? ""}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6E73]">
              Email (Never editable)
            </label>
            <input
              type="email"
              value={user?.email ?? ""}
              readOnly
              disabled
              className={inputClass}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#6E6E73]">
              Blood Group
            </label>
            <select
              disabled={!isEditing}
              value={isEditing ? bloodGroup : user?.bloodGroup ?? ""}
              onChange={(e) => setBloodGroup(e.target.value)}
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
              District
            </label>
            <select
              disabled={!isEditing}
              value={isEditing ? district : user?.district ?? ""}
              onChange={(e) => {
                setDistrict(e.target.value);
                setUpazila("");
              }}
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
              Upazila
            </label>
            <select
              disabled={!isEditing || !district}
              value={isEditing ? upazila : user?.upazila ?? ""}
              onChange={(e) => setUpazila(e.target.value)}
              className={inputClass}
            >
              <option value="">Select upazila</option>
              {(isEditing
                ? upazilas
                : BD_LOCATIONS.find((d) => d.name === user?.district)?.upazilas ?? []
              ).map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isEditing && (
          <div className="mt-8 flex justify-end">
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-xl bg-[#C81E1E] px-6 py-2.5 text-sm font-medium text-white transition hover:bg-[#991B1B] disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
