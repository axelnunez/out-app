"use client";

import { cn } from "@/lib/utils";

type CoachMascotProps = {
  size?: number;
  mood?: "happy" | "thinking";
  speaking?: boolean;
  className?: string;
};

export function CoachMascot({
  size = 48,
  mood = "happy",
  speaking = false,
  className,
}: CoachMascotProps) {
  const isThinking = mood === "thinking";
  const bobSpeed = speaking ? "1.2s" : "2.4s";

  return (
    <div
      className={cn("relative flex-shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
      >
        {/* whole panda group — breathing bob */}
        <g>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0,0; 0,-2; 0,0"
            dur={bobSpeed}
            repeatCount="indefinite"
          />

          {/* ── EARS ── */}
          <circle cx="25" cy="22" r="14" fill="#1a1a1a" />
          <circle cx="75" cy="22" r="14" fill="#1a1a1a" />
          {/* inner ear */}
          <circle cx="25" cy="22" r="8" fill="#2d2d2d" />
          <circle cx="75" cy="22" r="8" fill="#2d2d2d" />

          {/* ── HEAD ── */}
          <ellipse cx="50" cy="48" rx="35" ry="32" fill="#f5f5f5" />
          {/* subtle head outline */}
          <ellipse
            cx="50"
            cy="48"
            rx="35"
            ry="32"
            fill="none"
            stroke="#e0e0e0"
            strokeWidth="0.8"
          />

          {/* ── EYE PATCHES ── */}
          <ellipse
            cx="35"
            cy="43"
            rx="12"
            ry="10"
            fill="#1a1a1a"
            transform={isThinking ? "rotate(-8 35 43)" : "rotate(-5 35 43)"}
          />
          <ellipse
            cx="65"
            cy="43"
            rx="12"
            ry="10"
            fill="#1a1a1a"
            transform={isThinking ? "rotate(8 65 43)" : "rotate(5 65 43)"}
          />

          {/* ── EYES ── */}
          <g className={isThinking ? "" : ""}>
            {/* left eye white */}
            <ellipse cx="35" cy="42" rx="5.5" ry={isThinking ? "4" : "5.5"} fill="white" />
            {/* left pupil */}
            <circle
              cx={isThinking ? "37" : "36"}
              cy={isThinking ? "40" : "42"}
              r="3"
              fill="#1a1a1a"
            />
            {/* left eye highlight */}
            <circle
              cx={isThinking ? "38.5" : "37.5"}
              cy={isThinking ? "39" : "40.5"}
              r="1.2"
              fill="white"
            />

            {/* right eye white */}
            <ellipse cx="65" cy="42" rx="5.5" ry={isThinking ? "4" : "5.5"} fill="white" />
            {/* right pupil */}
            <circle
              cx={isThinking ? "67" : "66"}
              cy={isThinking ? "40" : "42"}
              r="3"
              fill="#1a1a1a"
            />
            {/* right eye highlight */}
            <circle
              cx={isThinking ? "68.5" : "67.5"}
              cy={isThinking ? "39" : "40.5"}
              r="1.2"
              fill="white"
            />

            {/* BLINK — scaleY squash on both eyes */}
            {!isThinking && (
              <>
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="1 1; 1 0.1; 1 1"
                  keyTimes="0; 0.5; 1"
                  dur="0.2s"
                  begin="3s; 7s; 12s"
                  fill="freeze"
                  additive="sum"
                />
              </>
            )}
          </g>

          {/* ── NOSE ── */}
          <ellipse cx="50" cy="52" rx="4" ry="2.8" fill="#1a1a1a" />
          {/* nose highlight */}
          <ellipse cx="49" cy="51" rx="1.5" ry="1" fill="#3a3a3a" opacity="0.5" />

          {/* ── MOUTH ── */}
          {isThinking ? (
            /* thinking — flat line, slightly offset */
            <path
              d="M44,57 Q50,58 56,57"
              stroke="#1a1a1a"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            /* happy — gentle smile */
            <path
              d="M42,56 Q50,64 58,56"
              stroke="#1a1a1a"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
          )}

          {/* ── BLUSH ── */}
          <ellipse cx="22" cy="52" rx="6" ry="3.5" fill="#ffb3ba" opacity="0.4" />
          <ellipse cx="78" cy="52" rx="6" ry="3.5" fill="#ffb3ba" opacity="0.4" />

          {/* ── BODY ── */}
          <ellipse cx="50" cy="82" rx="26" ry="18" fill="#f5f5f5" />
          <ellipse
            cx="50"
            cy="82"
            rx="26"
            ry="18"
            fill="none"
            stroke="#e0e0e0"
            strokeWidth="0.8"
          />
          {/* belly patch */}
          <ellipse cx="50" cy="84" rx="14" ry="11" fill="#fafafa" />

          {/* ── ARMS ── */}
          <ellipse
            cx="25"
            cy="78"
            rx="10"
            ry="7"
            fill="#1a1a1a"
            transform={isThinking ? "rotate(15 25 78)" : "rotate(-10 25 78)"}
          />
          <ellipse
            cx="75"
            cy="78"
            rx="10"
            ry="7"
            fill="#1a1a1a"
            transform={isThinking ? "rotate(-25 75 78)" : "rotate(10 75 78)"}
          />

          {/* ── FEET ── */}
          <ellipse cx="37" cy="96" rx="9" ry="5" fill="#1a1a1a" />
          <ellipse cx="63" cy="96" rx="9" ry="5" fill="#1a1a1a" />
        </g>
      </svg>

      {/* speaking indicator — animated dots */}
      {speaking && (
        <div className="absolute -top-1 -right-1 flex items-center gap-0.5">
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
            style={{ animationDelay: "0ms" }}
          />
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
            style={{ animationDelay: "150ms" }}
          />
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent animate-pulse"
            style={{ animationDelay: "300ms" }}
          />
        </div>
      )}
    </div>
  );
}
