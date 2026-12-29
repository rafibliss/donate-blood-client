import Link from "next/link";

function XLogo() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            BloodDrop
          </span>
          <p className="text-xs text-muted">
            Connecting blood donors with patients across Bangladesh.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-muted">
          <Link
            href="/donation-requests"
            className="transition-colors hover:text-foreground"
          >
            Donation Requests
          </Link>
          <Link
            href="/search"
            className="transition-colors hover:text-foreground"
          >
            Search Donors
          </Link>
          <a
            href="https://x.com"
            target="_blank"
            rel="noreferrer"
            aria-label="Follow us on X"
            className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-foreground"
          >
            <XLogo />
            <span>X</span>
          </a>
        </div>

        <p className="text-xs text-muted">
          &copy; {new Date().getFullYear()} BloodDrop. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
