"use client";

import { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const STARTER_CHIPS = [
  "Who can donate blood?",
  "How to prepare?",
  "Aftercare tips",
];

export default function BloodChatbot() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setError(null);
    setInput("");
    const historySnapshot = messages;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const res = await apiFetch<{
        success?: boolean;
        data?: { reply?: string };
      }>("/api/chatbot", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot.slice(-10),
        }),
      });

      const reply = res?.data?.reply?.trim();
      if (!reply) {
        throw new Error("Could not get a response. Please try again.");
      }

      setMessages((prev) => [...prev, { role: "model", text: reply }]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end sm:bottom-6 sm:right-6">
      {open && (
        <div
          className="mb-3 flex h-[min(70vh,520px)] w-[min(calc(100vw-2rem),380px)] flex-col overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white shadow-lg"
          role="dialog"
          aria-label="Blood Donation Assistant"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[#E5E5EA] bg-[#FFFFFF] px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FEF2F2] text-sm font-bold text-[#C81E1E]">
                +
              </span>
              <div>
                <p className="text-sm font-semibold leading-tight text-[#1D1D1F]">
                  Blood Donation Assistant
                </p>
                <p className="text-[11px] text-[#6E6E73]">
                  Eligibility, prep &amp; aftercare
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-lg p-1.5 text-[#6E6E73] transition hover:bg-[#F5F5F7] hover:text-[#1D1D1F]"
              aria-label="Close assistant"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-[#F5F5F7] px-4 py-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <div className="rounded-2xl border border-[#E5E5EA] bg-white p-3.5 text-sm leading-relaxed text-[#1D1D1F]">
                  Hi! Ask me anything about blood donor eligibility, how to
                  prepare, what to expect, or aftercare tips.
                </div>

                <div className="flex flex-wrap gap-2">
                  {STARTER_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      disabled={loading}
                      onClick={() => void sendMessage(chip)}
                      className="rounded-full border border-[#E5E5EA] bg-white px-3 py-1.5 text-xs font-medium text-[#1D1D1F] transition hover:border-[#C81E1E] hover:bg-[#FEF2F2] hover:text-[#C81E1E] disabled:opacity-50"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[#C81E1E] text-white"
                        : "border border-[#E5E5EA] bg-white text-[#1D1D1F]"
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl border border-[#E5E5EA] bg-white px-3.5 py-2.5 text-xs text-[#6E6E73]">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl border border-red-200 bg-[#FEF2F2] px-3 py-2 text-xs text-[#C81E1E]">
                {error}
              </div>
            )}

            <div ref={listEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#E5E5EA] bg-white px-3 py-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder="Ask about blood donation..."
              className="min-w-0 flex-1 rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-2 text-sm text-[#1D1D1F] placeholder-[#6E6E73] outline-none transition focus:border-[#C81E1E] focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="shrink-0 rounded-xl bg-[#C81E1E] px-3.5 py-2 text-xs font-medium text-white transition hover:bg-[#991B1B] disabled:cursor-not-allowed disabled:opacity-45"
            >
              Send
            </button>
          </form>

          {/* Disclaimer */}
          <p className="border-t border-[#E5E5EA] bg-[#FAFAFA] px-3 py-2 text-center text-[11px] leading-snug text-[#6E6E73]">
            <em>
              For personal medical advice, please consult a healthcare
              professional.
            </em>
          </p>
        </div>
      )}

      {/* Floating toggle button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-full border border-[#E5E5EA] bg-[#C81E1E] px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#991B1B]"
        aria-expanded={open}
        aria-label={open ? "Close Blood Donation Assistant" : "Open Blood Donation Assistant"}
      >
        <svg
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.9}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
          />
        </svg>
        <span className="hidden sm:inline">Blood Assistant</span>
      </button>
    </div>
  );
}
