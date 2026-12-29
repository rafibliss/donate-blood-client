"use client";

import { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { BloodGroup } from "@/lib/auth";
import { getDistrictNames, getUpazilasByDistrict } from "@/lib/bd-locations";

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

interface DonorResult {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  image?: string;
  bloodGroup?: string;
  district?: string;
  upazila?: string;
}

export default function SearchDonorsPage() {
  const districts = useMemo(() => getDistrictNames(), []);

  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");

  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [donors, setDonors] = useState<DonorResult[]>([]);

  const upazilas = useMemo(
    () => (district ? getUpazilasByDistrict(district) : []),
    [district]
  );

  async function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const params = new URLSearchParams();
      if (bloodGroup) params.set("bloodGroup", bloodGroup);
      if (district) params.set("district", district);
      if (upazila) params.set("upazila", upazila);

      const query = params.toString();
      const res = await apiFetch<{ success?: boolean; data?: DonorResult[] }>(
        `/api/users/search${query ? `?${query}` : ""}`,
        { skipAuth: true }
      );

      const list = Array.isArray(res) ? res : (res?.data ?? []);
      setDonors(list);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to search donors."
      );
      setDonors([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Search Donors
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Select blood group, district, and upazila to find available donors.
        </p>
      </div>

      <form
        onSubmit={(e) => void handleSearch(e)}
        className="mb-10 grid gap-4 rounded-2xl border border-border bg-surface p-6 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
      >
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="search-blood-group"
            className="text-sm font-medium text-foreground"
          >
            Blood Group
          </label>
          <select
            id="search-blood-group"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
          >
            <option value="">All blood groups</option>
            {BLOOD_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="search-district"
            className="text-sm font-medium text-foreground"
          >
            District
          </label>
          <select
            id="search-district"
            value={district}
            onChange={(e) => {
              setDistrict(e.target.value);
              setUpazila("");
            }}
            className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent"
          >
            <option value="">All districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="search-upazila"
            className="text-sm font-medium text-foreground"
          >
            Upazila
          </label>
          <select
            id="search-upazila"
            disabled={!district}
            value={upazila}
            onChange={(e) => setUpazila(e.target.value)}
            className="h-11 rounded-xl border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors focus:border-accent disabled:opacity-60"
          >
            <option value="">
              {district ? "All upazilas" : "Select district first"}
            </option>
            {upazilas.map((u) => (
              <option key={u} value={u}>
                {u}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {/* Intentionally empty on initial load until Search is clicked */}
      {hasSearched && (
        <>
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-32 animate-pulse rounded-2xl border border-border bg-surface"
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
          ) : donors.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-10 text-center">
              <p className="text-sm font-medium text-foreground">
                No donors matched your search criteria.
              </p>
              <p className="mt-1 text-xs text-muted">
                Try broadening your district or blood group filter.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {donors.map((donor) => {
                const avatar = donor.avatar || donor.image;
                const initials = donor.name
                  .split(" ")
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();

                return (
                  <article
                    key={donor._id ?? donor.id ?? donor.email}
                    className="flex h-full items-center gap-4 rounded-2xl border border-border bg-surface p-5"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-accent-soft text-sm font-semibold text-accent">
                      {avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={avatar}
                          alt={donor.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        initials
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="truncate text-sm font-semibold text-foreground">
                          {donor.name}
                        </h2>
                        {donor.bloodGroup && (
                          <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold text-accent">
                            {donor.bloodGroup}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-muted">
                        {donor.email}
                      </p>
                      {(donor.upazila || donor.district) && (
                        <p className="mt-1 truncate text-xs text-muted">
                          {[donor.upazila, donor.district]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
