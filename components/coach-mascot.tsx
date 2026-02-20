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
  const bobSpeed = speaking ? "1.2s" : "2.8s";

  return (
    <div
      className={cn("relative flex-shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 110"
        width={size}
        height={size}
        xmlns="http://www.w3.org/2000/svg"
        style={{ overflow: "visible" }}
      >
        <defs>
          {/* soft shadow for depth */}
          <filter id="pandaShadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.08" />
          </filter>
          {/* glow for the eye sparkles */}
          <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9bb3" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ff9bb3" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* whole panda — gentle breathing bob */}
        <g filter="url(#pandaShadow)">
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0,0; 0,-1.5; 0,0"
            dur={bobSpeed}
            repeatCount="indefinite"
          />

          {/* ── TINY BODY (chibi = small body, huge head) ── */}
          <ellipse cx="50" cy="95" rx="18" ry="13" fill="#f7f7f7" />
          {/* belly */}
          <ellipse cx="50" cy="96" rx="10" ry="8" fill="white" />

          {/* ── STUBBY ARMS ── */}
          <ellipse
            cx="30" cy="92" rx="8" ry="5.5"
            fill="#2a2a2a"
            transform={isThinking ? "rotate(20 30 92)" : "rotate(-15 30 92)"}
          >
            {!isThinking && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="-15 30 92; -8 30 92; -15 30 92"
                dur="3s"
                repeatCount="indefinite"
              />
            )}
          </ellipse>
          <ellipse
            cx="70" cy="92" rx="8" ry="5.5"
            fill="#2a2a2a"
            transform={isThinking ? "rotate(-30 70 92)" : "rotate(15 70 92)"}
          >
            {!isThinking && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="15 70 92; 8 70 92; 15 70 92"
                dur="3s"
                repeatCount="indefinite"
              />
            )}
          </ellipse>

          {/* ── LITTLE FEET ── */}
          <ellipse cx="40" cy="106" rx="7" ry="4" fill="#2a2a2a" />
          <ellipse cx="60" cy="106" rx="7" ry="4" fill="#2a2a2a" />
          {/* toe beans! */}
          <circle cx="36" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="40" cy="104" r="1.3" fill="#3d3d3d" />
          <circle cx="44" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="56" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="60" cy="104" r="1.3" fill="#3d3d3d" />
          <circle cx="64" cy="105" r="1.3" fill="#3d3d3d" />

          {/* ── BIG ROUND EARS ── */}
          <circle cx="20" cy="22" r="16" fill="#2a2a2a" />
          <circle cx="80" cy="22" r="16" fill="#2a2a2a" />
          {/* inner ear pink */}
          <circle cx="20" cy="22" r="9" fill="#4a4a4a" />
          <circle cx="80" cy="22" r="9" fill="#4a4a4a" />
          <circle cx="20" cy="22" r="5" fill="#e8a0b0" opacity="0.3" />
          <circle cx="80" cy="22" r="5" fill="#e8a0b0" opacity="0.3" />

          {/* ── HUGE HEAD (chibi ratio) ── */}
          <circle cx="50" cy="50" r="36" fill="#fafafa" />

          {/* ── EYE PATCHES — soft rounded ── */}
          <ellipse
            cx="34" cy="47" rx="14" ry="12"
            fill="#2a2a2a"
            transform={isThinking ? "rotate(-10 34 47)" : "rotate(-6 34 47)"}
          />
          <ellipse
            cx="66" cy="47" rx="14" ry="12"
            fill="#2a2a2a"
            transform={isThinking ? "rotate(10 66 47)" : "rotate(6 66 47)"}
          />

          {/* ── BIG SPARKLY EYES ── */}
          <g>
            {/* left eye */}
            <ellipse
              cx="34" cy="46"
              rx={isThinking ? "7" : "7.5"}
              ry={isThinking ? "5.5" : "7.5"}
              fill="white"
            />
            {/* left pupil — big and round */}
            <circle
              cx={isThinking ? "36.5" : "35"}
              cy={isThinking ? "44.5" : "46.5"}
              r="4.5"
              fill="#1a1a1a"
            />
            {/* left eye sparkle — big */}
            <circle
              cx={isThinking ? "38" : "37"}
              cy={isThinking ? "43" : "44"}
              r="2"
              fill="white"
            />
            {/* left eye sparkle — small */}
            <circle
              cx={isThinking ? "34" : "33"}
              cy={isThinking ? "46" : "48"}
              r="1"
              fill="white"
            />

            {/* right eye */}
            <ellipse
              cx="66" cy="46"
              rx={isThinking ? "7" : "7.5"}
              ry={isThinking ? "5.5" : "7.5"}
              fill="white"
            />
            {/* right pupil */}
            <circle
              cx={isThinking ? "68.5" : "67"}
              cy={isThinking ? "44.5" : "46.5"}
              r="4.5"
              fill="#1a1a1a"
            />
            {/* right eye sparkle — big */}
            <circle
              cx={isThinking ? "70" : "69"}
              cy={isThinking ? "43" : "44"}
              r="2"
              fill="white"
            />
            {/* right eye sparkle — small */}
            <circle
              cx={isThinking ? "66" : "65"}
              cy={isThinking ? "46" : "48"}
              r="1"
              fill="white"
            />

            {/* BLINK animation */}
            {!isThinking && (
              <animateTransform
                attributeName="transform"
                type="scale"
                values="1 1; 1 0.08; 1 1"
                keyTimes="0; 0.5; 1"
                dur="0.18s"
                begin="2.5s; 6s; 11s"
                fill="freeze"
                additive="sum"
              />
            )}
          </g>

          {/* ── CUTE ROUND NOSE ── */}
          <ellipse cx="50" cy="56" rx="3.5" ry="2.5" fill="#2a2a2a" />
          {/* nose shine */}
          <ellipse cx="49" cy="55" rx="1.5" ry="1" fill="#4a4a4a" opacity="0.6" />

          {/* ── MOUTH ── */}
          {isThinking ? (
            /* thinking — little "o" mouth */
            <ellipse cx="50" cy="62" rx="2.5" ry="2" fill="#2a2a2a" opacity="0.6" />
          ) : (
            /* happy — big warm smile with cat-mouth shape */
            <>
              <path
                d="M43,60 Q46.5,66 50,60"
                stroke="#2a2a2a"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M50,60 Q53.5,66 57,60"
                stroke="#2a2a2a"
                strokeWidth="1.5"
                fill="none"
                strokeLinecap="round"
              />
            </>
          )}

          {/* ── ROSY BLUSH CIRCLES ── */}
          <circle cx="18" cy="56" r="8" fill="url(#blushGrad)" />
          <circle cx="82" cy="56" r="8" fill="url(#blushGrad)" />

          {/* ── THINKING SPARKLES ── */}
          {isThinking && (
            <g opacity="0.6">
              <text x="78" y="30" fontSize="8" fill="#FFD700">✦</text>
              <text x="84" y="22" fontSize="6" fill="#FFD700">✦</text>
              <text x="74" y="20" fontSize="5" fill="#FFD700">✦</text>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 1,-1; 0,0"
                dur="2s"
                repeatCount="indefinite"
              />
            </g>
          )}
        </g>
      </svg>

      {/* speaking indicator — cute bouncing dots */}
      {speaking && (
        <div className="absolute -top-0.5 -right-0.5 flex items-center gap-0.5">
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent"
            style={{ animation: "bounce 0.6s ease-in-out infinite", animationDelay: "0ms" }}
          />
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent"
            style={{ animation: "bounce 0.6s ease-in-out infinite", animationDelay: "150ms" }}
          />
          <span
            className="block w-1.5 h-1.5 rounded-full bg-accent"
            style={{ animation: "bounce 0.6s ease-in-out infinite", animationDelay: "300ms" }}
          />
        </div>
      )}
    </div>
  );
}
