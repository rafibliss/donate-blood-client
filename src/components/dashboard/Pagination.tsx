"use client";

interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  onPageChange: (nextPage: number) => void;
}

export default function Pagination({
  page,
  totalPages,
  total,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1 && (total === undefined || total === 0)) return null;

  const pages = Array.from({ length: Math.max(1, totalPages) }, (_, i) => i + 1);

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E5E5EA] px-4 py-3 sm:flex-row">
      <p className="text-xs text-[#6E6E73]">
        Page <span className="font-medium text-[#1D1D1F]">{page}</span> of{" "}
        <span className="font-medium text-[#1D1D1F]">{Math.max(1, totalPages)}</span>
        {typeof total === "number" ? ` (${total} total)` : ""}
      </p>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg border border-[#E5E5EA] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>

        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
              p === page
                ? "bg-[#C81E1E] text-white"
                : "border border-[#E5E5EA] bg-white text-[#1D1D1F] hover:bg-[#F5F5F7]"
            }`}
          >
            {p}
          </button>
        ))}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-lg border border-[#E5E5EA] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
