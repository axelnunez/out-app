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
  const eyeY = mood === "thinking" ? -2 : 0;

  const mouthD =
    mood === "happy"
      ? "M-6,4 Q0,10 6,4"
      : "M-4,6 Q0,4 4,6";

  return (
    <div className={cn("relative flex-shrink-0", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="-20 -20 40 40">
        {/* outer glow */}
        <circle cx="0" cy="0" r="17" fill="var(--color-accent)" opacity="0.15">
          {speaking && (
            <animate
              attributeName="r"
              values="17;19;17"
              dur="1.5s"
              repeatCount="indefinite"
            />
          )}
        </circle>

        {/* body */}
        <ellipse cx="0" cy="1" rx="14" ry="13" fill="var(--color-accent)">
          <animate
            attributeName="ry"
            values="13;13.5;13"
            dur="2s"
            repeatCount="indefinite"
          />
        </ellipse>

        {/* left eye */}
        <ellipse cx="-5" cy={-3 + eyeY} rx="2.5" ry="3" fill="white" />
        <circle cx="-4.5" cy={-2.5 + eyeY} r="1.5" fill="var(--color-text)">
          <animate
            attributeName="cy"
            values={`${-2.5 + eyeY};${-3 + eyeY};${-2.5 + eyeY}`}
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>

        {/* right eye */}
        <ellipse cx="5" cy={-3 + eyeY} rx="2.5" ry="3" fill="white" />
        <circle cx="5.5" cy={-2.5 + eyeY} r="1.5" fill="var(--color-text)">
          <animate
            attributeName="cy"
            values={`${-2.5 + eyeY};${-3 + eyeY};${-2.5 + eyeY}`}
            dur="3s"
            repeatCount="indefinite"
          />
        </circle>

        {/* blush */}
        <ellipse cx="-9" cy="2" rx="3" ry="1.5" fill="#FF9999" opacity="0.4" />
        <ellipse cx="9" cy="2" rx="3" ry="1.5" fill="#FF9999" opacity="0.4" />

        {/* mouth */}
        <path
          d={mouthD}
          stroke="white"
          strokeWidth="1.5"
          fill="none"
          strokeLinecap="round"
        />

        {/* speaking indicator */}
        {speaking && (
          <>
            <circle cx="12" cy="-10" r="2" fill="var(--color-accent)" opacity="0.6">
              <animate
                attributeName="r"
                values="1;2.5;1"
                dur="0.8s"
                repeatCount="indefinite"
              />
            </circle>
            <circle cx="16" cy="-14" r="1.5" fill="var(--color-accent)" opacity="0.4">
              <animate
                attributeName="r"
                values="0.5;2;0.5"
                dur="0.8s"
                repeatCount="indefinite"
                begin="0.2s"
              />
            </circle>
          </>
        )}
      </svg>
    </div>
  );
}
