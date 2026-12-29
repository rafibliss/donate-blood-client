"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";

function BrandMark() {
  return (
    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white">
      <svg
        width="18"
        height="18"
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
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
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

  async function handleLogout() {
    setMenuOpen(false);
    await logout();
    router.push("/");
  }

  const avatarUrl = user?.avatar || user?.image;
  const initials = (user?.name ?? "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-foreground"
        >
          <BrandMark />
          <span>BloodDrop</span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            href="/donation-requests"
            className="text-sm font-medium text-muted transition-colors hover:text-foreground"
          >
            Donation Requests
          </Link>

          {!isLoading && isAuthenticated && (
            <Link
              href="/funding"
              className="text-sm font-medium text-muted transition-colors hover:text-foreground"
            >
              Funding
            </Link>
          )}

          {isLoading ? (
            <div className="h-9 w-9 animate-pulse rounded-full bg-border" />
          ) : !isAuthenticated ? (
            <Link
              href="/login"
              className="inline-flex h-9 items-center justify-center rounded-full bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
            >
              Login
            </Link>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-border bg-accent-soft text-xs font-semibold text-accent transition-opacity hover:opacity-90"
                aria-label="Open user menu"
                aria-expanded={menuOpen}
              >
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
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-border bg-surface py-1 shadow-sm">
                  <div className="border-b border-border px-4 py-2.5">
                    <p className="truncate text-sm font-medium text-foreground">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-muted">{user?.email}</p>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setMenuOpen(false)}
                    className="block px-4 py-2 text-sm text-foreground transition-colors hover:bg-background"
                  >
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="block w-full px-4 py-2 text-left text-sm text-accent transition-colors hover:bg-accent-soft"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
