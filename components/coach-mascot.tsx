"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type CoachMascotProps = {
  size?: number;
  mood?: "happy" | "thinking" | "calm" | "excited" | "sleepy" | "proud";
  speaking?: boolean;
  celebrating?: boolean;
  className?: string;
};

export function CoachMascot({
  size = 48,
  mood = "happy",
  speaking = false,
  celebrating = false,
  className,
}: CoachMascotProps) {
  const uid = useId().replace(/:/g, "");
  const shadowId = `pandaShadow${uid}`;
  const blushId = `blushGrad${uid}`;

  const isThinking = mood === "thinking";
  const isCalm = mood === "calm";
  const isExcited = mood === "excited";
  const isSleepy = mood === "sleepy";
  const isProud = mood === "proud";

  const bobSpeed = speaking
    ? "1.2s"
    : isExcited
    ? "1.5s"
    : isCalm
    ? "3.5s"
    : "2.8s";

  // eye dimensions based on mood
  const eyeRx = isSleepy ? "7" : isExcited ? "8" : isCalm ? "7" : isThinking ? "7" : "7.5";
  const eyeRy = isSleepy ? "3" : isExcited ? "9" : isCalm ? "5" : isThinking ? "5.5" : "7.5";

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
          <filter id={shadowId} x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000" floodOpacity="0.08" />
          </filter>
          <radialGradient id={blushId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff9bb3" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#ff9bb3" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* whole panda — gentle breathing bob */}
        <g filter={`url(#${shadowId})`}>
          <animateTransform
            attributeName="transform"
            type="translate"
            values="0,0; 0,-1.5; 0,0"
            dur={bobSpeed}
            repeatCount="indefinite"
          />

          {/* ── CELEBRATION HAT ── */}
          {celebrating && (
            <g>
              <polygon points="50,2 42,20 58,20" fill="var(--color-accent, #0088AA)" opacity="0.85" />
              <circle cx="50" cy="2" r="3" fill="#FFD700" />
              <line x1="42" y1="20" x2="58" y2="20" stroke="var(--color-accent, #0088AA)" strokeWidth="1.5" opacity="0.6" />
            </g>
          )}

          {/* ── TINY BODY ── */}
          <ellipse cx="50" cy="95" rx="18" ry="13" fill="#f7f7f7" />
          <ellipse cx="50" cy="96" rx="10" ry="8" fill="white" />

          {/* ── STUBBY ARMS ── */}
          <ellipse
            cx="30" cy="92" rx="8" ry="5.5"
            fill="#2a2a2a"
            transform={
              isThinking ? "rotate(20 30 92)"
              : isProud ? "rotate(-50 30 92)"
              : "rotate(-15 30 92)"
            }
          >
            {!isThinking && !isProud && (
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
          {/* toe beans */}
          <circle cx="36" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="40" cy="104" r="1.3" fill="#3d3d3d" />
          <circle cx="44" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="56" cy="105" r="1.3" fill="#3d3d3d" />
          <circle cx="60" cy="104" r="1.3" fill="#3d3d3d" />
          <circle cx="64" cy="105" r="1.3" fill="#3d3d3d" />

          {/* ── BIG ROUND EARS ── */}
          <circle cx="20" cy="22" r="16" fill="#2a2a2a" />
          <circle cx="80" cy="22" r="16" fill="#2a2a2a" />
          <circle cx="20" cy="22" r="9" fill="#4a4a4a" />
          <circle cx="80" cy="22" r="9" fill="#4a4a4a" />
          <circle cx="20" cy="22" r="5" fill="#e8a0b0" opacity="0.3" />
          <circle cx="80" cy="22" r="5" fill="#e8a0b0" opacity="0.3" />

          {/* ── HUGE HEAD ── */}
          <circle cx="50" cy="50" r="36" fill="#fafafa" />

          {/* ── EYE PATCHES ── */}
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

          {/* ── EYES ── */}
          {isProud ? (
            /* proud: closed happy eyes — curved lines */
            <g>
              <path d="M28,46 Q34,41 40,46" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
              <path d="M60,46 Q66,41 72,46" stroke="white" strokeWidth="2" fill="none" strokeLinecap="round" />
            </g>
          ) : (
            <g>
              {/* left eye */}
              <ellipse
                cx="34" cy="46"
                rx={eyeRx}
                ry={eyeRy}
                fill="white"
              />
              <circle
                cx={isThinking ? "36.5" : "35"}
                cy={isSleepy ? "46" : isThinking ? "44.5" : "46.5"}
                r="4.5"
                fill="#1a1a1a"
              />
              {/* left sparkle big */}
              <circle
                cx={isThinking ? "38" : "37"}
                cy={isThinking ? "43" : "44"}
                r={isExcited ? "2.2" : "2"}
                fill="white"
              />
              {/* left sparkle small */}
              <circle
                cx={isThinking ? "34" : "33"}
                cy={isThinking ? "46" : "48"}
                r="1"
                fill="white"
              />
              {/* excited: extra sparkle */}
              {isExcited && (
                <circle cx="31" cy="44" r="0.8" fill="white" />
              )}

              {/* right eye */}
              <ellipse
                cx="66" cy="46"
                rx={eyeRx}
                ry={eyeRy}
                fill="white"
              />
              <circle
                cx={isThinking ? "68.5" : "67"}
                cy={isSleepy ? "46" : isThinking ? "44.5" : "46.5"}
                r="4.5"
                fill="#1a1a1a"
              />
              {/* right sparkle big */}
              <circle
                cx={isThinking ? "70" : "69"}
                cy={isThinking ? "43" : "44"}
                r={isExcited ? "2.2" : "2"}
                fill="white"
              />
              {/* right sparkle small */}
              <circle
                cx={isThinking ? "66" : "65"}
                cy={isThinking ? "46" : "48"}
                r="1"
                fill="white"
              />
              {isExcited && (
                <circle cx="63" cy="44" r="0.8" fill="white" />
              )}

              {/* BLINK animation — not for sleepy (always droopy) or calm (slow blink) */}
              {!isThinking && !isSleepy && (
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="1 1; 1 0.08; 1 1"
                  keyTimes="0; 0.5; 1"
                  dur="0.18s"
                  begin={isCalm ? "3s; 8s; 14s" : "2.5s; 6s; 11s"}
                  fill="freeze"
                  additive="sum"
                />
              )}

              {/* sleepy: droopy lash lines */}
              {isSleepy && (
                <>
                  <line x1="28" y1="49" x2="40" y2="49" stroke="white" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
                  <line x1="60" y1="49" x2="72" y2="49" stroke="white" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
                </>
              )}
            </g>
          )}

          {/* ── CUTE ROUND NOSE ── */}
          <ellipse cx="50" cy="56" rx="3.5" ry="2.5" fill="#2a2a2a" />
          <ellipse cx="49" cy="55" rx="1.5" ry="1" fill="#4a4a4a" opacity="0.6" />

          {/* ── MOUTH ── */}
          {isThinking ? (
            <ellipse cx="50" cy="62" rx="2.5" ry="2" fill="#2a2a2a" opacity="0.6" />
          ) : isSleepy ? (
            /* yawn mouth */
            <ellipse cx="50" cy="62" rx="3" ry="3.5" fill="#2a2a2a" opacity="0.5" />
          ) : isExcited ? (
            /* wide open grin */
            <path d="M43,58 Q50,68 57,58" fill="#2a2a2a" opacity="0.5" />
          ) : isProud ? (
            /* big wide smile */
            <path d="M40,58 Q50,66 60,58" stroke="#2a2a2a" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          ) : isCalm ? (
            /* gentle single-curve smile */
            <path d="M44,60 Q50,64 56,60" stroke="#2a2a2a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          ) : (
            /* happy — cat-mouth "w" smile */
            <>
              <path d="M43,60 Q46.5,66 50,60" stroke="#2a2a2a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <path d="M50,60 Q53.5,66 57,60" stroke="#2a2a2a" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            </>
          )}

          {/* ── ROSY BLUSH CIRCLES ── */}
          <circle cx="18" cy="56" r="8" fill={`url(#${blushId})`} />
          <circle cx="82" cy="56" r="8" fill={`url(#${blushId})`} />

          {/* ── THINKING SPARKLES ── */}
          {isThinking && (
            <g opacity="0.6">
              <text x="78" y="30" fontSize="8" fill="#FFD700">&#10022;</text>
              <text x="84" y="22" fontSize="6" fill="#FFD700">&#10022;</text>
              <text x="74" y="20" fontSize="5" fill="#FFD700">&#10022;</text>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 1,-1; 0,0"
                dur="2s"
                repeatCount="indefinite"
              />
            </g>
          )}

          {/* ── SLEEPY ZZZ ── */}
          {isSleepy && (
            <g opacity="0.4">
              <text x="70" y="30" fontSize="10" fill="var(--color-accent, #0088AA)">z</text>
              <text x="78" y="22" fontSize="8" fill="var(--color-accent, #0088AA)">z</text>
              <text x="84" y="16" fontSize="6" fill="var(--color-accent, #0088AA)">z</text>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 2,-3; 0,0"
                dur="3s"
                repeatCount="indefinite"
              />
            </g>
          )}

          {/* ── EXCITED EXCLAMATION ── */}
          {isExcited && (
            <g opacity="0.5">
              <text x="76" y="25" fontSize="12" fill="#FFD700" fontWeight="bold">!</text>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="0,0; 0,-2; 0,0"
                dur="0.8s"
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
