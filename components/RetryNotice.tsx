"use client";

import React from "react";

interface RetryNoticeProps {
  /** What did not load, in Italian, and what it means for the page */
  message: string;
}

/** A failed query: says so and reloads the page on "Riprova". Never stands in for an answer. */
export const RetryNotice: React.FC<RetryNoticeProps> = ({ message }) => (
  <div
    role="alert"
    className="mx-auto flex max-w-md flex-col items-center gap-5 px-4 py-16 text-center"
  >
    <p className="text-base text-ink">{message}</p>
    <button
      type="button"
      onClick={() => window.location.reload()}
      className="flex min-h-11 items-center rounded-md border border-neon-red/60 px-5 text-base font-semibold text-neon-red transition-colors hover:bg-neon-red/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neon-red"
    >
      Riprova
    </button>
  </div>
);
