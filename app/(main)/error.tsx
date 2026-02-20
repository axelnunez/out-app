"use client";

import { CoachMascot } from "@/components/coach-mascot";

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-8 text-center">
      <CoachMascot size={72} mood="thinking" />
      <h2 className="text-xl font-semibold text-foreground mt-6 mb-2">
        something broke
      </h2>
      <p className="text-muted text-sm mb-8 max-w-[280px]">
        {error.message || "an unexpected error occurred. let\u2019s try again."}
      </p>
      <button
        onClick={reset}
        className="bg-accent text-white text-base font-medium px-8 py-3 rounded-btn transition-colors hover:bg-accent-light"
      >
        try again
      </button>
    </div>
  );
}
