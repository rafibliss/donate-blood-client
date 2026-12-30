"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";

function BrandMark() {
  return (
    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent text-white">
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 2.5C12 2.5 5 10.2 5 14.8C5 18.8 8.13401 22 12 22C15.866 22 19 18.8 19 14.8C19 10.2 12 2.5 12 2.5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  async function handleLogout() {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
  }

  const avatarUrl = user?.avatar || user?.image;
  const firstName = (user?.name ?? "Account").trim().split(/\s+/)[0];
  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navLinks = [
    { href: "/donation-requests", label: "Donation Requests" },
    { href: "/search", label: "Search Donors" },
    ...(!isLoading && isAuthenticated
      ? [{ href: "/funding", label: "Funding" }]
      : []),
  ];

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-2xl border border-[#E5E5EA]/80 bg-white/80 px-3 shadow-[0_4px_24px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-[#1D1D1F]"
        >
          <BrandMark />
          <span>BloodDrop</span>
        </Link>

        {/* Center pill track (desktop) */}
        <div className="hidden items-center gap-0.5 rounded-full bg-[#F5F5F7]/80 p-1 md:flex">
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                  active
                    ? "bg-white text-[#1D1D1F] shadow-sm"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right actions (desktop) */}
        <div className="hidden items-center gap-2 md:flex">
          {isLoading ? (
            <div className="h-8 w-24 animate-pulse rounded-full bg-[#E5E5EA]/80" />
          ) : !isAuthenticated ? (
            <>
              <Link
                href="/login"
                className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-8 items-center justify-center rounded-full bg-accent px-4 text-[13px] font-medium text-white transition-colors hover:bg-accent-hover"
              >
                Join as donor
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-9 items-center gap-2 rounded-full border border-[#E5E5EA] bg-white pl-1 pr-2.5 text-[13px] font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]/70"
                aria-label="Open user menu"
                aria-expanded={menuOpen}
              >
                <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-[11px] font-semibold text-accent">
                  {avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={avatarUrl}
                      alt={user?.name ?? "User avatar"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <span className="max-w-[96px] truncate">{firstName}</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`text-[#6E6E73] transition-transform duration-150 ${
                    menuOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white/95 py-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl">
                  <div className="border-b border-[#E5E5EA]/80 px-4 py-2">
                    <p className="truncate text-sm font-medium text-[#1D1D1F]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-[#6E6E73]">
                      {user?.email}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMenuOpen(false)}
                      className="block px-4 py-2 text-sm text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                    >
                      Profile
                    </Link>
                  </div>

                  <div className="border-t border-[#E5E5EA]/80 pt-1">
                    <button
                      type="button"
                      onClick={() => void handleLogout()}
                      className="block w-full px-4 py-2 text-left text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                    >
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7] md:hidden"
        >
          {mobileOpen ? (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* Mobile slide-down sheet */}
      {mobileOpen && (
        <div className="mx-auto mt-2 max-w-6xl overflow-hidden rounded-2xl border border-[#E5E5EA]/80 bg-white/95 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.08)] backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#F5F5F7] text-[#1D1D1F]"
                      : "text-[#6E6E73] hover:bg-[#F5F5F7]/70 hover:text-[#1D1D1F]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 border-t border-[#E5E5EA]/80 pt-3">
            {isLoading ? (
              <div className="h-10 w-full animate-pulse rounded-xl bg-[#E5E5EA]/70" />
            ) : !isAuthenticated ? (
              <div className="flex flex-col gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-[#E5E5EA] text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-accent text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  Join as donor
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2.5 px-3 py-2">
                  <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-xs font-semibold text-accent">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt={user?.name ?? "User avatar"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[#1D1D1F]">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-[#6E6E73]">
                      {user?.email}
                    </p>
                  </div>
                </div>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                >
                  Dashboard
                </Link>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-[#F5F5F7]"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  className="rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-accent transition-colors hover:bg-accent-soft"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
