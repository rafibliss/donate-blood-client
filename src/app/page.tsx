import Image from "next/image";
import Link from "next/link";
import ContactForm from "@/components/ContactForm";

const FEATURES = [
  {
    title: "Find Verified Donors",
    description:
      "Search donors by blood group, district, and upazila to connect with compatible volunteers quickly.",
    icon: (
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
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
    ),
  },
  {
    title: "Urgent Blood Requests",
    description:
      "Browse live pending donation requests with hospital details, date, time, and exact location.",
    icon: (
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
        <path d="M12 2.5C12 2.5 5 10.2 5 14.8C5 18.8 8.134 22 12 22s7-3.2 7-7.2C19 10.2 12 2.5 12 2.5Z" />
      </svg>
    ),
  },
  {
    title: "Simple Coordination",
    description:
      "Confirm your pledge in one click and track donation progress from pending to completed.",
    icon: (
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
        <path d="m9 12 2 2 4-4" />
        <circle cx="12" cy="12" r="9" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Banner */}
      <section className="relative flex min-h-[460px] items-center overflow-hidden border-b border-border bg-surface md:min-h-[540px]">
        <Image
          src="/images/hero-banner.jpeg"
          alt="Blood donors smiling together"
          fill
          priority
          sizes="100vw"
          className="object-cover object-right"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAFAFA]/95 via-[#FAFAFA]/85 to-[#FAFAFA]/55 md:from-[#FAFAFA]/95 md:via-[#FAFAFA]/70 md:to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-16 text-left sm:px-6 sm:py-20">
          <div className="max-w-xl">
            <p className="mb-4 inline-flex items-center rounded-full border border-accent/15 bg-accent-soft px-3.5 py-1 text-xs font-medium text-accent">
              Bangladesh Blood Donation Network
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-[#1D1D1F] sm:text-5xl">
              Every drop counts. Help save a life today.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-[#6E6E73] sm:text-lg">
              Connect directly with willing blood donors and urgent hospital
              requests across districts and upazilas.
            </p>
            <div className="mt-9 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                href="/register"
                className="inline-flex h-11 w-full items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:w-auto"
              >
                Join as a donor
              </Link>
              <Link
                href="/search"
                className="inline-flex h-11 w-full items-center justify-center rounded-full border border-border bg-surface/90 px-6 text-sm font-medium text-[#1D1D1F] transition-colors hover:bg-background sm:w-auto"
              >
                Search Donors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Section */}
      <section className="w-full bg-gradient-to-r from-[#FEECEC] via-[#FDF6F6] to-[#F5F5F7]">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              How BloodDrop Works
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-balance text-sm text-muted sm:text-base">
              A clear, fast way to donate blood or request help when every minute
              matters.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className="flex h-full flex-col rounded-2xl border border-border bg-white p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  {feature.icon}
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Us Section */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-5 lg:items-start">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Contact Us
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              Have a question about donating, urgent requests, or partnering
              with us? Send a message or call our helpline.
            </p>

            <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Emergency Helpline
              </p>
              <a
                href="tel:+8801700000000"
                className="mt-1 inline-block text-lg font-semibold text-foreground transition-colors hover:text-accent"
              >
                +880 1700-000000
              </a>
              <p className="mt-1 text-xs text-muted">
                Available daily, 8:00 AM – 10:00 PM BST
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
