"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { subscribeToPush } from "@/lib/push-notifications";
import { ChevronRight, Plus, Trash2, ArrowLeft, Moon as MoonIcon, Utensils, Dumbbell } from "lucide-react";

const TOTAL_STEPS = 9;

const MOODS = [
  { emoji: "😣", label: "struggling", value: 1 },
  { emoji: "😔", label: "rough", value: 2 },
  { emoji: "😐", label: "okay", value: 3 },
  { emoji: "🙂", label: "good", value: 4 },
  { emoji: "😊", label: "great", value: 5 },
] as const;

type CirclePerson = { name: string; contact: string };

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [fade, setFade] = useState(true);
  const [alreadyAuthed, setAlreadyAuthed] = useState(false);

  // form state
  const [displayName, setDisplayName] = useState("");
  const [mood, setMood] = useState<number | null>(null);
  const [innerCircle, setInnerCircle] = useState<CirclePerson[]>([
    { name: "", contact: "" },
  ]);
  const [checkinTime, setCheckinTime] = useState("08:00");
  const [email, setEmail] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authMessage, setAuthMessage] = useState("");
  const [studentDetected, setStudentDetected] = useState(false);

  // step transition
  const goTo = useCallback(
    (next: number) => {
      // if user is already authenticated, skip step 8 (auth step)
      const target = next === 8 && alreadyAuthed ? 9 : next;
      setFade(false);
      setTimeout(() => {
        setStep(target);
        setFade(true);
      }, 200);
    },
    [alreadyAuthed]
  );

  function goBack() {
    if (step > 2) {
      setFade(false);
      setTimeout(() => {
        setStep(step - 1);
        setFade(true);
      }, 200);
    }
  }

  // check if user is already authenticated (came from root page sign-in)
  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setAlreadyAuthed(true);
      }
    });
  }, []);

  // step 1: auto-advance after 2 seconds
  useEffect(() => {
    if (step === 1) {
      const timer = setTimeout(() => goTo(2), 2000);
      return () => clearTimeout(timer);
    }
  }, [step, goTo]);

  // inner circle helpers
  function updateCirclePerson(
    index: number,
    field: keyof CirclePerson,
    value: string
  ) {
    setInnerCircle((prev) =>
      prev.map((p, i) => (i === index ? { ...p, [field]: value } : p))
    );
  }

  function addCirclePerson() {
    if (innerCircle.length < 3) {
      setInnerCircle((prev) => [...prev, { name: "", contact: "" }]);
    }
  }

  function removeCirclePerson(index: number) {
    if (innerCircle.length > 1) {
      setInnerCircle((prev) => prev.filter((_, i) => i !== index));
    }
  }

  // auth: magic link
  async function handleMagicLink() {
    if (!email) return;
    setAuthLoading(true);
    setAuthMessage("");

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setAuthLoading(false);
    if (error) {
      setAuthMessage("something went wrong. try again.");
    } else {
      setAuthMessage("check your email for a magic link.");
    }
  }

  // auth: google oauth
  async function handleGoogle() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  // complete onboarding
  async function handleComplete() {
    const inviteCode = sessionStorage.getItem("invite_code");

    const res = await fetch("/api/onboarding/complete", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        invite_code: inviteCode,
        display_name: displayName,
        mood,
        inner_circle: innerCircle.filter((p) => p.name && p.contact),
        checkin_time: checkinTime,
      }),
    });

    const data = await res.json();

    sessionStorage.removeItem("invite_code");

    // show student detection briefly if detected
    if (data.is_student) {
      setStudentDetected(true);
      setTimeout(() => router.push("/home"), 2500);
    } else {
      router.push("/home");
    }
  }

  // restore step from URL (after auth redirect)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get("step");
    if (s) {
      setStep(parseInt(s, 10));
    }
  }, []);

  // validation helpers
  const circleValid =
    innerCircle.length >= 1 &&
    innerCircle.some((p) => p.name.trim() && p.contact.trim());

  return (
    <div className="min-h-screen bg-[#0D1117] flex flex-col">
      {/* progress dots + back button */}
      {step > 1 && (
        <div className="relative flex items-center justify-center pt-12 px-8">
          {step > 2 && (
            <button
              onClick={goBack}
              className="absolute left-6 text-white/50 hover:text-white/80 transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <div className="flex gap-2">
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition-colors ${
                  i + 1 <= step ? "bg-white" : "bg-white/20"
                }`}
              />
            ))}
          </div>
        </div>
      )}

      {/* step content */}
      <div
        className={`flex-1 flex flex-col items-center justify-center px-8 transition-opacity duration-200 ease ${
          fade ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* step 1: splash */}
        {step === 1 && (
          <div className="text-center">
            <div className="text-5xl font-bold text-white tracking-tight mb-4">
              out
            </div>
            <p className="text-white/60 text-lg">come back to yourself.</p>
          </div>
        )}

        {/* step 2: name */}
        {step === 2 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-8">
              what should we call you?
            </h2>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="first name"
              autoFocus
              className="w-full bg-transparent border-b-2 border-white/30 text-white text-center text-xl py-3 focus:outline-none focus:border-white placeholder:text-white/30 transition-colors"
            />
            <button
              onClick={() => displayName.trim() && goTo(3)}
              disabled={!displayName.trim()}
              className="mt-10 w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed"
            >
              next
            </button>
          </div>
        )}

        {/* step 3: mood */}
        {step === 3 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-10">
              how are you doing today?
            </h2>
            <div className="flex justify-between px-4">
              {MOODS.map((m) => (
                <button
                  key={m.value}
                  onClick={() => {
                    setMood(m.value);
                    setTimeout(() => goTo(4), 300);
                  }}
                  className={`flex flex-col items-center gap-2 transition-transform ${
                    mood === m.value ? "scale-125" : ""
                  }`}
                >
                  <span className="text-4xl">{m.emoji}</span>
                  <span className="text-white/50 text-xs">{m.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* step 4: song (placeholder) */}
        {step === 4 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-4">
              what song matches how you feel?
            </h2>
            <p className="text-white/40 text-sm mb-10">
              spotify integration coming soon
            </p>
            <button
              onClick={() => goTo(5)}
              className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
            >
              skip for now
            </button>
          </div>
        )}

        {/* step 5: pillar philosophy */}
        {step === 5 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-3">
              the three pillars
            </h2>
            <p className="text-white/50 text-sm mb-10 leading-relaxed max-w-[280px] mx-auto">
              everything starts here. master these three daily habits and everything else follows.
            </p>

            <div className="space-y-4 mb-10">
              <div className="bg-white/10 rounded-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <MoonIcon size={20} className="text-white/80" />
                </div>
                <div className="text-left">
                  <p className="text-white font-medium">sleep</p>
                  <p className="text-white/40 text-xs">rest is the foundation.</p>
                </div>
              </div>
              <div className="bg-white/10 rounded-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Utensils size={20} className="text-white/80" />
                </div>
                <div className="text-left">
                  <p className="text-white font-medium">eat real</p>
                  <p className="text-white/40 text-xs">fuel your body right.</p>
                </div>
              </div>
              <div className="bg-white/10 rounded-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Dumbbell size={20} className="text-white/80" />
                </div>
                <div className="text-left">
                  <p className="text-white font-medium">move</p>
                  <p className="text-white/40 text-xs">your body was built for motion.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => goTo(6)}
              className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
            >
              got it
            </button>
          </div>
        )}

        {/* step 6: inner circle */}
        {step === 6 && (
          <div className="w-full max-w-sm">
            <h2 className="text-white text-2xl mb-2 text-center">
              who are your people?
            </h2>
            <p className="text-white/40 text-sm mb-8 text-center">
              add 1–3 people you trust
            </p>

            <div className="space-y-4">
              {innerCircle.map((person, i) => (
                <div
                  key={i}
                  className="bg-white/10 rounded-card p-card-padding space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 text-sm">
                      person {i + 1}
                    </span>
                    {innerCircle.length > 1 && (
                      <button
                        onClick={() => removeCirclePerson(i)}
                        className="text-white/30 hover:text-white/60 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={person.name}
                    onChange={(e) =>
                      updateCirclePerson(i, "name", e.target.value)
                    }
                    placeholder="name"
                    className="w-full bg-transparent border-b border-white/20 text-white py-2 text-sm focus:outline-none focus:border-white/50 placeholder:text-white/20 transition-colors"
                  />
                  <input
                    type="text"
                    value={person.contact}
                    onChange={(e) =>
                      updateCirclePerson(i, "contact", e.target.value)
                    }
                    placeholder="phone or email"
                    className="w-full bg-transparent border-b border-white/20 text-white py-2 text-sm focus:outline-none focus:border-white/50 placeholder:text-white/20 transition-colors"
                  />
                </div>
              ))}
            </div>

            {innerCircle.length < 3 && (
              <button
                onClick={addCirclePerson}
                className="mt-4 flex items-center gap-2 text-white/50 hover:text-white/80 text-sm transition-colors mx-auto"
              >
                <Plus size={16} />
                add another person
              </button>
            )}

            <button
              onClick={() => circleValid && goTo(7)}
              disabled={!circleValid}
              className="mt-8 w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed"
            >
              next
            </button>
          </div>
        )}

        {/* step 7: check-in time */}
        {step === 7 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-8">
              when should we check in?
            </h2>
            <input
              type="time"
              value={checkinTime}
              onChange={(e) => setCheckinTime(e.target.value)}
              className="w-full bg-transparent border-b-2 border-white/30 text-white text-center text-xl py-3 focus:outline-none focus:border-white [color-scheme:dark] transition-colors"
            />
            <button
              onClick={() => {
                // request notification permission after setting check-in time
                subscribeToPush().catch(() => {});
                goTo(8);
              }}
              className="mt-10 w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
            >
              next
            </button>
          </div>
        )}

        {/* step 8: auth (skipped if user already signed in from root page) */}
        {step === 8 && (
          <div className="w-full max-w-sm text-center">
            <h2 className="text-white text-2xl mb-8">save your progress</h2>

            <div className="space-y-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email address"
                className="w-full bg-transparent border-b-2 border-white/30 text-white text-center text-base py-3 focus:outline-none focus:border-white placeholder:text-white/30 transition-colors"
              />
              <button
                onClick={handleMagicLink}
                disabled={!email || authLoading}
                className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {authLoading ? "sending..." : "send magic link"}
              </button>

              <div className="flex items-center gap-4 py-2">
                <div className="flex-1 h-px bg-white/20" />
                <span className="text-white/40 text-sm">or</span>
                <div className="flex-1 h-px bg-white/20" />
              </div>

              <button
                onClick={handleGoogle}
                className="w-full bg-white text-[#1A1A1A] text-base font-medium py-4 rounded-btn transition-colors hover:bg-white/90 flex items-center justify-center gap-3"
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
                continue with google
              </button>

              {authMessage && (
                <p className="text-white/60 text-sm">{authMessage}</p>
              )}
            </div>

            <button
              onClick={() => goTo(9)}
              className="mt-6 text-white/40 hover:text-white/60 text-sm transition-colors"
            >
              skip for now
            </button>
          </div>
        )}

        {/* step 9: you're in */}
        {step === 9 && (
          <div className="w-full max-w-sm text-center">
            {studentDetected ? (
              <>
                <div className="text-4xl font-bold text-white tracking-tight mb-6">
                  &#127891;
                </div>
                <p className="text-white text-xl font-medium mb-3">
                  student detected.
                </p>
                <p className="text-white/60 text-base">
                  pro features unlocked free.
                </p>
              </>
            ) : (
              <>
                <div className="text-4xl font-bold text-white tracking-tight mb-6">
                  you&apos;re in.
                </div>
                <p className="text-white/60 text-base leading-relaxed mb-12">
                  15 minutes a day.
                  <br />
                  eat. sleep. move.
                  <br />
                  that&apos;s the practice.
                </p>
                <button
                  onClick={handleComplete}
                  className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light flex items-center justify-center gap-2"
                >
                  start your first session
                  <ChevronRight size={18} />
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
