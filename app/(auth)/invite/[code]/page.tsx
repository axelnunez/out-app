"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

type InviteState =
  | { status: "loading" }
  | { status: "valid"; inviterName: string }
  | { status: "invalid" };

export default function InviteCodePage() {
  const params = useParams();
  const router = useRouter();
  const code = params.code as string;
  const [state, setState] = useState<InviteState>({ status: "loading" });

  useEffect(() => {
    async function validate() {
      try {
        const res = await fetch("/api/invite/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = await res.json();

        if (data.valid) {
          setState({ status: "valid", inviterName: data.inviter_name });
        } else {
          setState({ status: "invalid" });
        }
      } catch {
        setState({ status: "invalid" });
      }
    }

    validate();
  }, [code]);

  function handleAccept() {
    sessionStorage.setItem("invite_code", code);
    router.push("/onboarding");
  }

  if (state.status === "loading") {
    return (
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="w-12 h-12 skeleton rounded-full" />
      </div>
    );
  }

  if (state.status === "invalid") {
    return (
      <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center px-8 text-center">
        <div className="text-4xl font-bold text-white tracking-tight mb-6">
          out
        </div>
        <p className="text-white/70 text-lg">
          this invite isn&apos;t active.
          <br />
          ask someone for a new one.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center px-8 text-center">
      <div className="text-4xl font-bold text-white tracking-tight mb-8">
        out
      </div>

      <p className="text-white text-xl mb-2">
        hey. {state.inviterName} wants you in.
      </p>

      <p className="text-white/60 text-base mb-12">come back to yourself.</p>

      <button
        onClick={handleAccept}
        className="w-full max-w-xs bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
      >
        accept invite
      </button>
    </div>
  );
}
