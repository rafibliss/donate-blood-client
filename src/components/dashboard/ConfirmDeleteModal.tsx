"use client";

interface ConfirmDeleteModalProps {
  open: boolean;
  title?: string;
  description?: string;
  isDeleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteModal({
  open,
  title = "Delete donation request?",
  description = "This action cannot be undone. The request will be permanently removed.",
  isDeleting = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E5E5EA] bg-white p-6 shadow-lg">
        <h3
          id="confirm-delete-title"
          className="text-lg font-semibold tracking-tight text-[#1D1D1F]"
        >
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#6E6E73]">
          {description}
        </p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="rounded-lg border border-[#E5E5EA] bg-white px-4 py-2 text-sm font-medium text-[#1D1D1F] transition hover:bg-[#F5F5F7] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="rounded-lg bg-[#C81E1E] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#991B1B] disabled:opacity-60"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
