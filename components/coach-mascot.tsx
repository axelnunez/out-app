"use client";

import { useRef, useEffect } from "react";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import pandaIdle from "@/public/lottie/panda-idle.json";
import pandaThinking from "@/public/lottie/panda-thinking.json";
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
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const animationData = mood === "thinking" ? pandaThinking : pandaIdle;

  useEffect(() => {
    if (lottieRef.current) {
      lottieRef.current.setSpeed(speaking ? 1.3 : 1);
    }
  }, [speaking]);

  return (
    <div
      className={cn("relative flex-shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        loop
        autoplay
        style={{ width: size, height: size }}
      />

      {/* speaking indicator — pulsing dots overlay */}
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
