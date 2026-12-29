"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { useAuth, type BloodGroup } from "@/lib/auth";
import { getDistrictNames, getUpazilasByDistrict } from "@/lib/bd-locations";
import { uploadImageToImgBB } from "@/lib/imgbb";

const BLOOD_GROUPS: BloodGroup[] = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function RegisterPage() {
  const { refreshSession } = useAuth();
  const router = useRouter();

  const districts = useMemo(() => getDistrictNames(), []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup>("A+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const upazilas = useMemo(
    () => (district ? getUpazilasByDistrict(district) : []),
    [district]
  );

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (!district || !upazila) {
      setError("Please select both district and upazila.");
      return;
    }

    setSubmitting(true);

    try {
      let avatarUrl = "";
      if (avatarFile) {
        avatarUrl = await uploadImageToImgBB(avatarFile);
      }

      await apiFetch("/api/auth/sign-up/email", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          image: avatarUrl || undefined,
          avatar: avatarUrl || undefined,
          bloodGroup,
          district,
          upazila,
        }),
      });

      await refreshSession();
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-xl items-center px-4 py-12 sm:px-6">
      <div className="w-full rounded-2xl border border-border bg-surface p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-muted">
            Join as a donor to help patients across Bangladesh.
          </p>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-name"
                className="text-sm font-medium text-foreground"
              >
                Full Name
              </label>
              <input
                id="reg-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahim Uddin"
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-email"
                className="text-sm font-medium text-foreground"
              >
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-avatar"
                className="text-sm font-medium text-foreground"
              >
                Avatar Image
              </label>
              <input
                id="reg-avatar"
                type="file"
                accept="image/*"
                onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
                className="h-11 rounded-xl border border-border bg-background px-3 py-2 text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-accent-soft file:px-2.5 file:py-1 file:text-xs file:font-medium file:text-accent"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-blood-group"
                className="text-sm font-medium text-foreground"
              >
                Blood Group
              </label>
              <select
                id="reg-blood-group"
                required
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup)}
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
              >
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-district"
                className="text-sm font-medium text-foreground"
              >
                District
              </label>
              <select
                id="reg-district"
                required
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value);
                  setUpazila("");
                }}
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
              >
                <option value="">Select district</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-upazila"
                className="text-sm font-medium text-foreground"
              >
                Upazila
              </label>
              <select
                id="reg-upazila"
                required
                disabled={!district}
                value={upazila}
                onChange={(e) => setUpazila(e.target.value)}
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-60"
              >
                <option value="">
                  {district ? "Select upazila" : "Select district first"}
                </option>
                {upazilas.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-password"
                className="text-sm font-medium text-foreground"
              >
                Password
              </label>
              <input
                id="reg-password"
                type="password"
                required
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reg-confirm-password"
                className="text-sm font-medium text-foreground"
              >
                Confirm Password
              </label>
              <input
                id="reg-confirm-password"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus:border-accent"
              />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-accent/20 bg-accent-soft px-4 py-2.5 text-sm text-accent"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-full bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-accent hover:text-accent-hover"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
