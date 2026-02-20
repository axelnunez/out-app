"use client";

import { useMemo } from "react";

type BreathPhase = "inhale" | "hold" | "exhale";

type BreathingOrbProps = {
  phase: BreathPhase;
  scale: number;
  active: boolean;
};

const PARTICLE_COUNT = 14;

export function BreathingOrb({ phase, scale, active }: BreathingOrbProps) {
  // generate particle positions once
  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
        angle: (360 / PARTICLE_COUNT) * i,
        delay: (i * 0.2).toFixed(1),
        size: 3 + Math.random() * 3,
      })),
    []
  );

  // orbit speed changes per phase
  const orbitDuration =
    phase === "inhale" ? "8s" : phase === "hold" ? "14s" : "10s";

  // inner glow intensifies during hold
  const glowOpacity = phase === "hold" ? 0.6 : 0.3;
  const glowSize = phase === "hold" ? 180 : 140;

  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 300, height: 300 }}
    >
      {/* particle ring */}
      {active && (
        <div
          className="absolute inset-0"
          style={{
            animation: `orbitSpin ${orbitDuration} linear infinite`,
          }}
        >
          {particles.map((p, i) => {
            const rad = (p.angle * Math.PI) / 180;
            const radius = 155; // orbit radius
            const x = 150 + Math.cos(rad) * radius - p.size / 2;
            const y = 150 + Math.sin(rad) * radius - p.size / 2;

            return (
              <div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: p.size,
                  height: p.size,
                  left: x,
                  top: y,
                  background: "rgba(255, 255, 255, 0.6)",
                  animation: `particlePulse 2s ease-in-out ${p.delay}s infinite`,
                }}
              />
            );
          })}
        </div>
      )}

      {/* outer glow ring */}
      <div
        className="absolute rounded-full transition-all duration-1000 ease-in-out"
        style={{
          width: 280 * scale,
          height: 280 * scale,
          background: `radial-gradient(circle, rgba(0, 170, 204, ${glowOpacity * 0.3}) 0%, transparent 70%)`,
        }}
      />

      {/* main orb */}
      <div
        className="absolute rounded-full transition-all ease-in-out"
        style={{
          width: 220 * scale,
          height: 220 * scale,
          transitionDuration: active ? "1000ms" : "300ms",
          background: `radial-gradient(circle at 40% 35%,
            rgba(0, 204, 238, 0.9) 0%,
            rgba(0, 136, 170, 0.8) 40%,
            rgba(0, 88, 120, 0.7) 80%,
            rgba(0, 60, 90, 0.6) 100%)`,
          boxShadow: `
            0 0 ${glowSize * scale}px rgba(0, 170, 204, ${glowOpacity}),
            inset 0 -20px 40px rgba(0, 0, 0, 0.2),
            inset 0 20px 40px rgba(255, 255, 255, 0.1)
          `,
        }}
      />

      {/* inner light highlight */}
      <div
        className="absolute rounded-full transition-all duration-1000 ease-in-out"
        style={{
          width: 100 * scale,
          height: 80 * scale,
          top: `calc(50% - ${60 * scale}px)`,
          background: `radial-gradient(ellipse, rgba(255, 255, 255, 0.15) 0%, transparent 70%)`,
        }}
      />
    </div>
  );
}
