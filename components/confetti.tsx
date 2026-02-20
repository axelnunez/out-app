"use client";

import { useEffect, useState } from "react";

const COLORS = [
  "var(--color-accent)",
  "var(--color-green)",
  "var(--color-orange)",
  "var(--color-accent-light)",
  "#FFD700",
];

type Particle = {
  id: number;
  x: number;
  color: string;
  delay: number;
  size: number;
  rotation: number;
};

export function Confetti({ trigger }: { trigger: boolean }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!trigger) return;

    const newParticles: Particle[] = Array.from({ length: 14 }, (_, i) => ({
      id: i,
      x: 20 + Math.random() * 60,
      color: COLORS[i % COLORS.length],
      delay: Math.random() * 0.3,
      size: 6 + Math.random() * 6,
      rotation: Math.random() * 360,
    }));

    setParticles(newParticles);

    const timer = setTimeout(() => setParticles([]), 1800);
    return () => clearTimeout(timer);
  }, [trigger]);

  if (particles.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute top-1/4"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size * 0.6,
            backgroundColor: p.color,
            borderRadius: 2,
            transform: `rotate(${p.rotation}deg)`,
            animation: `confettiFall 1.5s ease-out ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  );
}
