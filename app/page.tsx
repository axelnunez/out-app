"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";

export default function RootPage() {
  const router = useRouter();
  const supabase = createClient();
  const [mode, setMode] = useState<"buttons" | "email" | "sent">("buttons");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  // intercept OAuth code landing on / and forward to /auth/callback
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("code")) {
      window.location.href = `/auth/callback${window.location.search}`;
      return;
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        router.replace("/home");
      } else {
        setCheckingAuth(false);
      }
    });
  }, [supabase, router]);

  async function handleGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  async function handleMagicLink() {
    if (!email.trim()) return;
    setLoading(true);

    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);

    if (error) {
      console.error("magic link error:", error);
      return;
    }

    setMode("sent");
  }

  // don't flash UI while checking auth
  if (checkingAuth) {
    return <div className="min-h-screen bg-[#0D1117]" />;
  }

  return (
    <div className="min-h-screen bg-[#0D1117] flex flex-col items-center justify-center px-8">
      <div className="w-full max-w-sm flex flex-col items-center">
        {/* logo */}
        <h1 className="text-[48px] font-bold text-white tracking-tight leading-none">
          out
        </h1>
        <p className="text-white/50 text-lg italic mt-3">
          come back to yourself.
        </p>

        <div className="mt-16 w-full space-y-4">
          {mode === "buttons" && (
            <>
              {/* google */}
              <button
                onClick={handleGoogle}
                className="w-full bg-white text-[#1A1A1A] text-base font-medium py-4 rounded-btn flex items-center justify-center gap-3 transition-colors hover:bg-white/90"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden>
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                sign in with google
              </button>

              {/* email */}
              <button
                onClick={() => setMode("email")}
                className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
              >
                sign in with email
              </button>
            </>
          )}

          {mode === "email" && (
            <>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your email"
                autoFocus
                onKeyDown={(e) => e.key === "Enter" && handleMagicLink()}
                className="w-full bg-white text-[#1A1A1A] text-base py-4 px-5 rounded-btn placeholder:text-[#1A1A1A]/40 focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <button
                onClick={handleMagicLink}
                disabled={!email.trim() || loading}
                className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? "sending..." : "send magic link"}
              </button>
              <button
                onClick={() => setMode("buttons")}
                className="w-full text-white/40 text-sm hover:text-white/60 transition-colors py-2"
              >
                back
              </button>
            </>
          )}

          {mode === "sent" && (
            <div className="text-center space-y-4">
              <p className="text-white text-lg">check your email.</p>
              <p className="text-white/50 text-sm">we sent you a link.</p>
              <button
                onClick={() => {
                  setMode("email");
                  setEmail("");
                }}
                className="text-accent text-sm hover:text-accent-light transition-colors mt-4"
              >
                try another email
              </button>
            </div>
          )}
        </div>

        {/* footer */}
        {mode === "buttons" && (
          <p className="mt-12 text-white/30 text-sm text-center">
            don&apos;t have an account?{" "}
            <a
              href="mailto:axel@imout.club?subject=I want an invite to OUT"
              className="text-white/50 underline hover:text-white/70 transition-colors"
            >
              get an invite
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
