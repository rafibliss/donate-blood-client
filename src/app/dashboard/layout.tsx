"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import PrivateRoute from "@/components/PrivateRoute";
import { useAuth, type UserRole } from "@/lib/auth";

interface NavItem {
  href: string;
  label: string;
  roles: UserRole[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard Home", roles: ["donor", "volunteer", "admin"] },
  { href: "/dashboard/profile", label: "Profile", roles: ["donor", "volunteer", "admin"] },
  { href: "/dashboard/my-donation-requests", label: "My Donation Requests", roles: ["donor"] },
  { href: "/dashboard/create-donation-request", label: "Create Request", roles: ["donor"] },
  { href: "/dashboard/all-users", label: "All Users", roles: ["admin"] },
  {
    href: "/dashboard/all-blood-donation-request",
    label: "All Blood Requests",
    roles: ["admin", "volunteer"],
  },
];

function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleLinks = NAV_ITEMS.filter(
    (item) => user && item.roles.includes(user.role)
  );

  const avatarSrc = user?.avatar || user?.image || "";
  const initials = (user?.name ?? "U")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex items-center justify-between border-b border-[#E5E5EA] px-5 py-5">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-base font-semibold tracking-tight text-[#1D1D1F]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C81E1E] text-sm font-bold text-white">
            +
          </span>
          BloodCare
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#6E6E73] hover:bg-[#F5F5F7] lg:hidden"
          aria-label="Close sidebar"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* User snippet */}
      <div className="border-b border-[#E5E5EA] px-5 py-4">
        <div className="flex items-center gap-3">
          {avatarSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarSrc}
              alt={user?.name ?? "User"}
              className="h-10 w-10 rounded-full border border-[#E5E5EA] object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FEF2F2] text-sm font-semibold text-[#C81E1E]">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#1D1D1F]">
              {user?.name ?? "User"}
            </p>
            <p className="truncate text-xs capitalize text-[#6E6E73]">
              {user?.role ?? "donor"}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleLinks.map((item) => {
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-[#FEF2F2] text-[#C81E1E]"
                  : "text-[#1D1D1F] hover:bg-[#F5F5F7]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom links */}
      <div className="space-y-1 border-t border-[#E5E5EA] px-3 py-4">
        <Link
          href="/"
          className="flex items-center rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#6E6E73] transition hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
        >
          ← Back to Home
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center rounded-xl px-3.5 py-2.5 text-left text-sm font-medium text-[#C81E1E] transition hover:bg-[#FEF2F2]"
        >
          Logout
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F7] lg:flex">
      {/* Mobile drawer trigger */}
      <button
        type="button"
        onClick={() => setSidebarOpen(true)}
        className="fixed left-4 top-4 z-30 inline-flex items-center gap-2 rounded-xl border border-[#E5E5EA] bg-white px-3 py-2 text-xs font-medium text-[#1D1D1F] shadow-sm lg:hidden"
        aria-label="Open navigation menu"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
        Menu
      </button>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Mobile sidebar drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-[#E5E5EA] bg-white transition-transform duration-200 lg:hidden ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {renderSidebarContent()}
      </aside>

      {/* Desktop persistent sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[#E5E5EA] bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Main content area (no top navbar) */}
      <main className="min-w-0 flex-1 px-4 pb-12 pt-16 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <PrivateRoute>
      <DashboardShell>{children}</DashboardShell>
    </PrivateRoute>
  );
}
