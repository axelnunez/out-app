# Aesthetics & UX Overhaul — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Ship 12 improvements covering panda personality, breathing gradients, empty state illustrations, celebration animations, music FAB, onboarding back button + pillar education, error boundaries, specific error messages, offline detection, viewport accessibility, and reduced motion support.

**Architecture:** All changes are client-side React components and CSS. No API changes needed. New components: `confetti.tsx`, `empty-state-illustration.tsx`, `offline-banner.tsx`, `error.tsx`, `global-error.tsx`. Existing components modified in-place. Onboarding gains one new step (bumping `TOTAL_STEPS` from 8 to 9).

**Tech Stack:** Next.js 14 App Router, React 18, TypeScript, Tailwind CSS, SVG, CSS keyframes, `navigator.onLine` API.

---

### Task 1: Viewport Accessibility Fix (K)

**Files:**
- Modify: `app/layout.tsx:29-35`

**Step 1: Fix viewport config**

In `app/layout.tsx`, replace lines 29-35:

```typescript
export const viewport: Viewport = {
  themeColor: "#0088AA",
  width: "device-width",
  initialScale: 1,
};
```

Remove `maximumScale: 1` and `userScalable: false`.

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/layout.tsx
git commit -m "fix: re-enable pinch-to-zoom for accessibility (WCAG)"
```

---

### Task 2: Reduced Motion Support (L)

**Files:**
- Modify: `app/globals.css` (append at end)

**Step 1: Add reduced motion media query**

Append to end of `app/globals.css`:

```css
/* ============ REDUCED MOTION ============ */
@media (prefers-reduced-motion: reduce) {
  /* disable all custom animations */
  .skeleton { animation: none; }
  .typing-dot { animation: none; opacity: 0.5; }

  /* disable orb particles and spin */
  [style*="orbitSpin"],
  [style*="particlePulse"] {
    animation: none !important;
  }

  /* disable SVG animateTransform (panda bob, blink, arm wave) */
  animateTransform { dur: 0s; }

  /* keep transitions very short instead of removing completely */
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/globals.css
git commit -m "fix: respect prefers-reduced-motion for all animations"
```

---

### Task 3: Panda Personality Expansion (A)

**Files:**
- Modify: `components/coach-mascot.tsx` (full rewrite of component)

**Step 1: Expand mood type and add new SVG elements**

Replace the entire `components/coach-mascot.tsx` with an expanded version that:

1. Changes the `mood` type from `"happy" | "thinking"` to `"happy" | "thinking" | "calm" | "excited" | "sleepy" | "proud"`
2. Adds new optional prop `celebrating?: boolean` (shows party hat)
3. For each new mood, define eye shape/size, mouth path, and extras:

**calm:** Eyes use `ry="5"` (half-lidded) with a soft single-curve smile path. Same body as happy but slower bob (3.5s).

**excited:** Eyes use `ry="9"` (extra wide) with extra sparkle highlights (3 per eye). Open grin mouth via filled path `M43,58 Q50,68 57,58`. Faster bob (1.5s). Add small exclamation SVG text "!" above head.

**sleepy:** Eyes use `ry="3"` (droopy) with small lines for lashes below. Tiny "o" yawn mouth `ellipse rx="3" ry="3.5"`. Add floating "z" text elements with translate animation upward.

**proud:** Eyes fully closed (just curved lines `M28,46 Q34,42 40,46`). Big wide smile `M40,58 Q50,66 60,58` filled. One paw raised (left arm rotated up to `-50 30 92`).

**celebrating:** Tiny party hat triangle above head: `polygon points="50,5 43,22 57,22"` with accent fill and small pom-pom circle at tip.

Key implementation notes:
- Use `useMemo` or conditionals (not hooks) to derive SVG attributes from mood
- Keep the same `CoachMascotProps` interface pattern but with expanded union type
- All existing `mood="happy"` and `mood="thinking"` call sites remain unchanged
- Filter IDs should use `useId()` or a stable unique prefix to avoid conflicts if multiple pandas render

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds. No type errors (existing call sites still use "happy" | "thinking").

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add components/coach-mascot.tsx
git commit -m "feat: expand panda moods — calm, excited, sleepy, proud + celebration hat"
```

---

### Task 4: Breathing Responsive Gradients (B)

**Files:**
- Modify: `app/(main)/breathe/page.tsx:77-89` (gradient constants)
- Modify: `app/globals.css` (add new keyframes)

**Step 1: Add gradient animation keyframes to globals.css**

Add before the reduced-motion section in `app/globals.css`:

```css
/* breathing page — responsive gradient shifts */
@keyframes breatheInhaleLight {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes breatheHoldLight {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes breatheExhaleLight {
  0% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes breatheInhaleDark {
  0% { background-position: 0% 50%; }
  100% { background-position: 100% 50%; }
}

@keyframes breatheHoldDark {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

@keyframes breatheExhaleDark {
  0% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

**Step 2: Update gradient constants in breathe page**

Replace `LIGHT_BACKGROUNDS` (lines 78-82) with gradients that use `background-size: 200% 200%`:

```typescript
const LIGHT_BACKGROUNDS: Record<BreathPhase, { background: string; animation: string }> = {
  inhale: {
    background: "linear-gradient(170deg, #e8f4f8 0%, #d0ebf5 25%, #c8d8f0 50%, #d8d0eb 75%, #e0e8f5 100%)",
    animation: "breatheInhaleLight 4s ease forwards",
  },
  hold: {
    background: "linear-gradient(170deg, #d8d0eb 0%, #ddd8ef 25%, #d5e0f0 50%, #ddd8ef 75%, #d8d0eb 100%)",
    animation: "breatheHoldLight 4s ease-in-out infinite",
  },
  exhale: {
    background: "linear-gradient(170deg, #d8d0eb 0%, #d8e6f0 25%, #dfe0ee 50%, #d8e6f0 75%, #e5f0f5 100%)",
    animation: "breatheExhaleLight 6s ease forwards",
  },
};
```

Same pattern for `DARK_BACKGROUNDS` (lines 85-89):

```typescript
const DARK_BACKGROUNDS: Record<BreathPhase, { background: string; animation: string }> = {
  inhale: {
    background: "linear-gradient(170deg, #0a0e1a 0%, #0d1b2a 25%, #15103a 50%, #1a1040 75%, #0d1b2a 100%)",
    animation: "breatheInhaleDark 4s ease forwards",
  },
  hold: {
    background: "linear-gradient(170deg, #1a1040 0%, #151a3a 25%, #0d1025 50%, #151a3a 75%, #1a0e30 100%)",
    animation: "breatheHoldDark 4s ease-in-out infinite",
  },
  exhale: {
    background: "linear-gradient(170deg, #1a1040 0%, #0e1428 25%, #121030 50%, #0e1428 75%, #080c18 100%)",
    animation: "breatheExhaleDark 6s ease forwards",
  },
};
```

**Step 3: Update the style application**

Update the `bgGradient` variable (around line 250-256) and the div style to apply both background and animation:

```typescript
const bgStyle = state === "breathing"
  ? backgrounds[breathPhase]
  : {
      background: isDark
        ? "linear-gradient(170deg, #0a0e1a 0%, #0d1828 40%, #121030 100%)"
        : "linear-gradient(170deg, #e8f4f8 0%, #ddedf5 40%, #e2e4f0 100%)",
      animation: "none",
    };
```

And on the container div (line 268-271):

```tsx
style={{
  background: bgStyle.background,
  backgroundSize: state === "breathing" ? "200% 200%" : "100% 100%",
  animation: bgStyle.animation,
  transition: "background 2s ease",
}}
```

Also update `pandaMood` (line 262-263) to use the new "calm" mood:

```typescript
const pandaMood: "happy" | "thinking" | "calm" =
  breathPhase === "hold" ? "thinking" : breathPhase === "exhale" ? "calm" : "happy";
```

**Step 4: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 5: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(main)/breathe/page.tsx app/globals.css
git commit -m "feat: responsive breathing gradients that shift within each phase"
```

---

### Task 5: Confetti Component (D)

**Files:**
- Create: `components/confetti.tsx`
- Modify: `app/globals.css` (add confetti keyframes)

**Step 1: Add confetti keyframes to globals.css**

Add before the reduced-motion section:

```css
/* confetti burst */
@keyframes confettiFall {
  0% { transform: translateY(0) rotate(0deg); opacity: 1; }
  100% { transform: translateY(120px) rotate(720deg); opacity: 0; }
}

@keyframes confettiBurst {
  0% { transform: scale(0); opacity: 0; }
  10% { transform: scale(1); opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
}
```

**Step 2: Create confetti component**

Create `components/confetti.tsx`:

```tsx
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
      x: 20 + Math.random() * 60, // spread across 20-80% of width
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
```

**Step 3: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 4: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add components/confetti.tsx app/globals.css
git commit -m "feat: add CSS confetti burst component"
```

---

### Task 6: Empty State Illustrations (C)

**Files:**
- Create: `components/empty-state-illustration.tsx`

**Step 1: Create the reusable illustration component**

Create `components/empty-state-illustration.tsx` with a `type` prop that renders different small SVG panda illustrations. Each illustration is ~80px, monochrome with accent tinting, and uses `currentColor` for theme awareness.

Types: `"locked"`, `"empty-circle"`, `"seedling"`, `"headphones"`, `"wave"`

Each illustration is a simplified panda silhouette (just head + relevant prop):

- **locked:** Panda head + holding a padlock icon below chin
- **empty-circle:** Two small panda head outlines with "+" text between them
- **seedling:** Panda head looking down at a small plant sprout with two leaves
- **headphones:** Panda head wearing over-ear headphones + floating music notes
- **wave:** Panda head + one raised arm waving (open mouth happy)

All use `text-muted` as the primary fill color with `text-accent` highlights.

```tsx
"use client";

type IllustrationType = "locked" | "empty-circle" | "seedling" | "headphones" | "wave";

export function EmptyStateIllustration({
  type,
  size = 80,
}: {
  type: IllustrationType;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="text-muted"
      xmlns="http://www.w3.org/2000/svg"
    >
      {type === "locked" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="36" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="26" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="26" r="10" fill="currentColor" opacity="0.12" />
          {/* eye patches */}
          <ellipse cx="42" cy="35" rx="7" ry="6" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="35" rx="7" ry="6" fill="currentColor" opacity="0.2" />
          {/* eyes */}
          <circle cx="42" cy="35" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="35" r="3" fill="currentColor" opacity="0.4" />
          {/* nose */}
          <ellipse cx="50" cy="41" rx="2.5" ry="1.8" fill="currentColor" opacity="0.3" />
          {/* padlock */}
          <rect x="40" y="66" width="20" height="16" rx="3" fill="currentColor" opacity="0.2" />
          <path d="M44,66 V60 Q44,54 50,54 Q56,54 56,60 V66" stroke="currentColor" strokeWidth="2.5" fill="none" opacity="0.25" />
          <circle cx="50" cy="74" r="2" fill="currentColor" opacity="0.3" />
        </g>
      )}

      {type === "empty-circle" && (
        <g opacity="0.5">
          {/* left panda head */}
          <circle cx="25" cy="45" r="16" fill="currentColor" opacity="0.12" />
          <circle cx="16" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="34" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="21" cy="44" r="2" fill="currentColor" opacity="0.3" />
          <circle cx="29" cy="44" r="2" fill="currentColor" opacity="0.3" />
          {/* plus sign */}
          <text x="50" y="52" textAnchor="middle" fontSize="20" fill="var(--color-accent)" opacity="0.5" fontWeight="300">+</text>
          {/* right panda head */}
          <circle cx="75" cy="45" r="16" fill="currentColor" opacity="0.12" />
          <circle cx="66" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="84" cy="37" r="7" fill="currentColor" opacity="0.1" />
          <circle cx="71" cy="44" r="2" fill="currentColor" opacity="0.3" />
          <circle cx="79" cy="44" r="2" fill="currentColor" opacity="0.3" />
        </g>
      )}

      {type === "seedling" && (
        <g opacity="0.5">
          {/* panda head looking down */}
          <circle cx="50" cy="30" r="20" fill="currentColor" opacity="0.15" />
          <circle cx="38" cy="22" r="9" fill="currentColor" opacity="0.12" />
          <circle cx="62" cy="22" r="9" fill="currentColor" opacity="0.12" />
          <ellipse cx="44" cy="32" rx="5" ry="3" fill="currentColor" opacity="0.2" />
          <ellipse cx="56" cy="32" rx="5" ry="3" fill="currentColor" opacity="0.2" />
          {/* eyes looking down */}
          <circle cx="44" cy="33" r="2.5" fill="currentColor" opacity="0.35" />
          <circle cx="56" cy="33" r="2.5" fill="currentColor" opacity="0.35" />
          {/* nose */}
          <ellipse cx="50" cy="38" rx="2" ry="1.5" fill="currentColor" opacity="0.3" />
          {/* seedling */}
          <line x1="50" y1="82" x2="50" y2="68" stroke="var(--color-green)" strokeWidth="2" opacity="0.5" />
          <ellipse cx="44" cy="66" rx="6" ry="4" fill="var(--color-green)" opacity="0.3" transform="rotate(-20 44 66)" />
          <ellipse cx="56" cy="68" rx="5" ry="3.5" fill="var(--color-green)" opacity="0.3" transform="rotate(20 56 68)" />
          {/* ground */}
          <ellipse cx="50" cy="84" rx="14" ry="3" fill="currentColor" opacity="0.1" />
        </g>
      )}

      {type === "headphones" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="45" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="35" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="35" r="10" fill="currentColor" opacity="0.12" />
          {/* eyes */}
          <ellipse cx="42" cy="44" rx="6" ry="5" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="44" rx="6" ry="5" fill="currentColor" opacity="0.2" />
          <circle cx="42" cy="44" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="44" r="3" fill="currentColor" opacity="0.4" />
          {/* nose + smile */}
          <ellipse cx="50" cy="51" rx="2" ry="1.5" fill="currentColor" opacity="0.3" />
          <path d="M46,54 Q50,58 54,54" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.25" />
          {/* headphones */}
          <path d="M26,42 Q26,22 50,22 Q74,22 74,42" stroke="var(--color-accent)" strokeWidth="3" fill="none" opacity="0.4" />
          <rect x="22" y="38" width="8" height="14" rx="4" fill="var(--color-accent)" opacity="0.35" />
          <rect x="70" y="38" width="8" height="14" rx="4" fill="var(--color-accent)" opacity="0.35" />
          {/* music notes */}
          <text x="80" y="28" fontSize="10" fill="var(--color-accent)" opacity="0.4">♪</text>
          <text x="86" y="20" fontSize="8" fill="var(--color-accent)" opacity="0.3">♫</text>
        </g>
      )}

      {type === "wave" && (
        <g opacity="0.5">
          {/* panda head */}
          <circle cx="50" cy="40" r="22" fill="currentColor" opacity="0.15" />
          <circle cx="37" cy="30" r="10" fill="currentColor" opacity="0.12" />
          <circle cx="63" cy="30" r="10" fill="currentColor" opacity="0.12" />
          {/* eyes */}
          <ellipse cx="42" cy="39" rx="6" ry="5.5" fill="currentColor" opacity="0.2" />
          <ellipse cx="58" cy="39" rx="6" ry="5.5" fill="currentColor" opacity="0.2" />
          <circle cx="42" cy="39" r="3" fill="currentColor" opacity="0.4" />
          <circle cx="58" cy="39" r="3" fill="currentColor" opacity="0.4" />
          {/* happy mouth */}
          <path d="M44,48 Q50,54 56,48" stroke="currentColor" strokeWidth="1.2" fill="none" opacity="0.3" />
          {/* waving arm */}
          <ellipse cx="74" cy="58" rx="7" ry="5" fill="currentColor" opacity="0.2" transform="rotate(-30 74 58)" />
          {/* body */}
          <ellipse cx="50" cy="72" rx="14" ry="10" fill="currentColor" opacity="0.1" />
        </g>
      )}
    </svg>
  );
}
```

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add components/empty-state-illustration.tsx
git commit -m "feat: add reusable empty state SVG illustrations"
```

---

### Task 7: Integrate Empty States + Confetti into Pages

**Files:**
- Modify: `app/(main)/brotherhood/page.tsx:147-169` (locked state), `183-186` (empty circle), `311-314` (empty activity)
- Modify: `app/(main)/journey/page.tsx:319-334` (empty journey)
- Modify: `app/(main)/music/page.tsx:324-327` (empty circle songs)
- Modify: `app/(main)/home/page.tsx:233-275` (celebration — add confetti)

**Step 1: Brotherhood locked state**

In `app/(main)/brotherhood/page.tsx`, add import:
```typescript
import { EmptyStateIllustration } from "@/components/empty-state-illustration";
```

Replace the lock icon (line 149) `<Lock size={48} className="text-muted mb-6" />` with:
```tsx
<EmptyStateIllustration type="locked" size={96} />
<div className="h-4" />
```

**Step 2: Brotherhood empty circle**

Replace the text at line 184-185 `<p className="text-muted text-sm">add people to your circle in settings</p>` with:
```tsx
<div className="flex flex-col items-center py-6">
  <EmptyStateIllustration type="empty-circle" size={80} />
  <p className="text-muted text-sm mt-3">add people to your circle in settings</p>
</div>
```

**Step 3: Brotherhood empty activity**

Replace line 313 `<p className="text-muted text-sm">no activity from your circle yet today</p>` with:
```tsx
<div className="flex flex-col items-center py-6">
  <EmptyStateIllustration type="wave" size={72} />
  <p className="text-muted text-sm mt-3">no activity from your circle yet today</p>
</div>
```

**Step 4: Journey empty state**

In `app/(main)/journey/page.tsx`, add import:
```typescript
import { EmptyStateIllustration } from "@/components/empty-state-illustration";
```

Replace the empty journey card content (lines 326-331) with:
```tsx
<div className="flex flex-col items-center">
  <EmptyStateIllustration type="seedling" size={88} />
  <p className="text-foreground text-base font-medium mb-2 mt-3">
    your journey starts here
  </p>
  <p className="text-muted text-sm">
    check in for a few days to see your progress
  </p>
</div>
```

**Step 5: Music empty circle songs**

In `app/(main)/music/page.tsx`, add import:
```typescript
import { EmptyStateIllustration } from "@/components/empty-state-illustration";
```

Replace line 325-326 `<p className="text-muted text-sm">add people to your circle to see their songs</p>` with:
```tsx
<div className="flex flex-col items-center py-6">
  <EmptyStateIllustration type="headphones" size={80} />
  <p className="text-muted text-sm mt-3">add people to your circle to see their songs</p>
</div>
```

**Step 6: Home celebration — add confetti**

In `app/(main)/home/page.tsx`, add import:
```typescript
import { Confetti } from "@/components/confetti";
```

Inside the celebration return block (after `<FadeIn delay={0}>` on line 236, before the card div), add:
```tsx
<Confetti trigger={showCelebration} />
```

**Step 7: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 8: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(main)/brotherhood/page.tsx app/(main)/journey/page.tsx app/(main)/music/page.tsx app/(main)/home/page.tsx
git commit -m "feat: add empty state illustrations + confetti on check-in celebration"
```

---

### Task 8: Music FAB on Home Page (E)

**Files:**
- Modify: `app/(main)/home/page.tsx`

**Step 1: Add floating music button**

In the main return of `app/(main)/home/page.tsx`, after the privacy footer `FadeIn` block (around line 699) and before the closing `</div>`, add a floating action button:

```tsx
{/* ── Music FAB ── */}
<Link
  href="/music"
  className="fixed bottom-28 right-5 z-30 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-transform hover:scale-105 active:scale-95"
  style={{
    background: "linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-light) 100%)",
    boxShadow: "0 4px 16px rgba(0, 136, 170, 0.3)",
  }}
>
  <Music size={20} className="text-white" />
</Link>
```

Also remove or keep the existing music link card (lines 656-683) — keep it for users who scroll, the FAB is for quick access.

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(main)/home/page.tsx
git commit -m "feat: add floating music action button on home page"
```

---

### Task 9: Onboarding Back Button + Pillar Step (F, G)

**Files:**
- Modify: `app/(auth)/onboarding/page.tsx`

**Step 1: Add back button and pillar philosophy step**

Changes needed:

1. Add `import { ArrowLeft } from "lucide-react"` (add ArrowLeft to existing import, and add Moon, Utensils, Dumbbell)
2. Change `TOTAL_STEPS` from 8 to 9
3. Add `goBack` function:
```typescript
const goBack = useCallback(
  (current: number) => {
    // from pillar step (was step 5, now step 4 is song, 5 is new pillar step)
    // adjust numbering: splash=1, name=2, mood=3, song=4, pillars=5, circle=6, time=7, auth=8, complete=9
    let prev = current - 1;
    if (prev === 8 && alreadyAuthed) prev = 7; // skip auth going back too
    if (prev < 2) return; // don't go back past name step
    setFade(false);
    setTimeout(() => {
      setStep(prev);
      setFade(true);
    }, 200);
  },
  [alreadyAuthed]
);
```

4. Update the `goTo` function to handle the new step numbering:
   - Step 7 (old) becomes step 8 (auth), so skip check changes from `next === 7` to `next === 8`

5. Add back button arrow in the progress dots area (after the dots, before step content), visible on steps 2+:
```tsx
{step > 1 && (
  <div className="relative flex justify-center gap-2 pt-12 px-8">
    {step >= 2 && (
      <button
        onClick={() => goBack(step)}
        className="absolute left-6 top-12 text-white/40 hover:text-white/70 transition-colors"
      >
        <ArrowLeft size={22} />
      </button>
    )}
    {Array.from({ length: TOTAL_STEPS }, (_, i) => (
      <div key={i} className={`w-2 h-2 rounded-full transition-colors ${i + 1 <= step ? "bg-white" : "bg-white/20"}`} />
    ))}
  </div>
)}
```

6. Insert new pillar step between mood (step 3→4) and circle (step 5→6). The new step numbering:
   - 1: Splash
   - 2: Name
   - 3: Mood
   - 4: Song
   - **5: Pillars (NEW)**
   - 6: Circle
   - 7: Check-in time
   - 8: Auth
   - 9: Complete

Add the new step 5 content after the song step (step 4):

```tsx
{/* step 5: pillars philosophy (NEW) */}
{step === 5 && (
  <div className="w-full max-w-sm text-center">
    <h2 className="text-white text-2xl mb-3">
      three pillars of wellness
    </h2>
    <div className="flex justify-center gap-8 my-10">
      <div className="flex flex-col items-center gap-2">
        <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
          <Moon size={24} className="text-white/70" />
        </div>
        <span className="text-white/50 text-xs">sleep</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
          <Utensils size={24} className="text-white/70" />
        </div>
        <span className="text-white/50 text-xs">eat real</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center">
          <Dumbbell size={24} className="text-white/70" />
        </div>
        <span className="text-white/50 text-xs">move</span>
      </div>
    </div>
    <p className="text-white/50 text-sm leading-relaxed mb-10">
      these three habits are the foundation.<br />
      check one off each day.
    </p>
    <button
      onClick={() => goTo(6)}
      className="w-full bg-accent text-white text-base font-medium py-4 rounded-btn transition-colors hover:bg-accent-light"
    >
      got it
    </button>
  </div>
)}
```

7. Update all existing step numbers: old step 5 (circle) → 6, old step 6 (time) → 7, old step 7 (auth) → 8, old step 8 (complete) → 9

8. Update auto-advance splash timer: stays as `goTo(2)` (no change)

9. Update mood auto-advance: `goTo(4)` stays as `goTo(4)` (no change)

10. Update song skip: `goTo(5)` changes to `goTo(5)` BUT now step 5 is pillars, so song skip becomes `goTo(5)` — already correct since we inserted pillars as step 5.

Wait — re-checking: Currently song is step 4 and `goTo(5)` goes to circle. With the new numbering, step 4 (song) → `goTo(5)` goes to pillars. Then pillars step 5 → `goTo(6)` goes to circle. This is correct.

11. Update circle next: from `goTo(6)` to `goTo(7)`
12. Update check-in time next: from `goTo(7)` to `goTo(8)`
13. Update auth step skip check: from `next === 7` to `next === 8`
14. Update auth skip link: from `goTo(8)` to `goTo(9)`
15. Update step 8 render (was step 7, auth) and step 9 render (was step 8, complete)
16. Update splash auto-advance check: `step === 1` stays same

**Step 2: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(auth)/onboarding/page.tsx
git commit -m "feat: onboarding back button + pillar philosophy step"
```

---

### Task 10: Error Boundaries (H)

**Files:**
- Create: `app/(main)/error.tsx`
- Create: `app/global-error.tsx`

**Step 1: Create route-level error boundary**

Create `app/(main)/error.tsx`:

```tsx
"use client";

import { CoachMascot } from "@/components/coach-mascot";

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-8 text-center">
      <CoachMascot size={72} mood="thinking" />
      <h2 className="text-xl font-semibold text-foreground mt-6 mb-2">
        something broke
      </h2>
      <p className="text-muted text-sm mb-8 max-w-[280px]">
        {error.message || "an unexpected error occurred. let\u2019s try again."}
      </p>
      <button
        onClick={reset}
        className="bg-accent text-white text-base font-medium px-8 py-3 rounded-btn transition-colors hover:bg-accent-light"
      >
        try again
      </button>
    </div>
  );
}
```

**Step 2: Create global error boundary**

Create `app/global-error.tsx`:

```tsx
"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html>
      <body
        style={{
          backgroundColor: "#0D1117",
          color: "#E6E6E6",
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div>
          <p style={{ fontSize: "3rem", marginBottom: "1rem" }}>🐼</p>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>
            something went wrong
          </h2>
          <p style={{ color: "#6B7280", fontSize: "0.875rem", marginBottom: "2rem" }}>
            the app ran into an unexpected error.
          </p>
          <button
            onClick={reset}
            style={{
              background: "#0088AA",
              color: "white",
              border: "none",
              padding: "0.75rem 2rem",
              borderRadius: "14px",
              fontSize: "1rem",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            reload
          </button>
        </div>
      </body>
    </html>
  );
}
```

Note: Global error boundary cannot use components/CSS since it replaces the entire page. Uses inline styles only.

**Step 3: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 4: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add "app/(main)/error.tsx" app/global-error.tsx
git commit -m "feat: add route-level + global error boundaries"
```

---

### Task 11: Specific Error Messages + Retry (I)

**Files:**
- Modify: `app/(main)/home/page.tsx:172-212` (check-in save)
- Modify: `app/(main)/coach/page.tsx:175-211` (send message)
- Modify: `app/(main)/music/page.tsx:120-137` (search)

**Step 1: Home page — check-in retry**

In `app/(main)/home/page.tsx`, add `saveError` state:
```typescript
const [saveError, setSaveError] = useState(false);
```

Update the `handleSave` catch block (line 208-210):
```typescript
} catch {
  setSaveError(true);
}
```

Add a retry banner below the check-in button (after line 639, inside the FadeIn):
```tsx
{saveError && (
  <div className="mt-3 flex items-center justify-center gap-2">
    <p className="text-red text-sm">couldn&apos;t save your check-in</p>
    <button
      onClick={() => { setSaveError(false); handleSave(); }}
      className="text-accent text-sm font-medium underline"
    >
      retry
    </button>
  </div>
)}
```

Clear `setSaveError(false)` at the start of `handleSave`.

**Step 2: Coach page — message retry**

In `app/(main)/coach/page.tsx`, update error handling to show retry on the failed message bubble.

Change the error message in the catch block (line 205-207) to mark the last user message as failed:

Add `failedMsgId` state:
```typescript
const [failedMsgId, setFailedMsgId] = useState<string | null>(null);
```

In catch block:
```typescript
} catch {
  setFailedMsgId(tempUserMsg.id);
  setErrorMsg("message didn't send");
}
```

Update the message bubble rendering — for user messages with matching failedMsgId, add a tap-to-retry:
```tsx
{msg.role === "user" && msg.id === failedMsgId && (
  <button
    onClick={() => {
      setMessages((prev) => prev.filter((m) => m.id !== msg.id));
      setFailedMsgId(null);
      setErrorMsg(null);
      handleSend(msg.content);
    }}
    className="text-red text-xs mt-1 text-right block w-full"
  >
    failed — tap to retry
  </button>
)}
```

**Step 3: Music page — better search error**

Already has `searchError` state. Update the catch block message (line 133) to be more specific:
```typescript
setSearchError("couldn't search spotify — check your connection");
```

Add a retry button next to the error:
```tsx
{searchError && !searching && (
  <div className="mt-2 flex items-center gap-2 px-1">
    <p className="text-red text-xs">{searchError}</p>
    <button
      onClick={() => handleSearch(query)}
      className="text-accent text-xs font-medium underline"
    >
      retry
    </button>
  </div>
)}
```

**Step 4: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 5: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(main)/home/page.tsx app/(main)/coach/page.tsx app/(main)/music/page.tsx
git commit -m "feat: specific error messages with retry for check-in, coach, music"
```

---

### Task 12: Offline Detection Banner (J)

**Files:**
- Create: `components/offline-banner.tsx`
- Modify: `app/(main)/layout.tsx`

**Step 1: Create offline banner component**

Create `components/offline-banner.tsx`:

```tsx
"use client";

import { useState, useEffect } from "react";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    function handleOffline() { setOffline(true); }
    function handleOnline() { setOffline(false); }

    // check initial state
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setOffline(true);
    }

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-orange/90 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium">
      <WifiOff size={14} />
      you&apos;re offline — some features may not work
    </div>
  );
}
```

**Step 2: Add to main layout**

In `app/(main)/layout.tsx`, add import and render:

```tsx
import { BottomNav } from "@/components/bottom-nav";
import { InstallPrompt } from "@/components/install-prompt";
import { WelcomeGuide } from "@/components/welcome-guide";
import { OfflineBanner } from "@/components/offline-banner";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <OfflineBanner />
      <main className="pb-24">{children}</main>
      <BottomNav />
      <InstallPrompt />
      <WelcomeGuide />
    </div>
  );
}
```

**Step 3: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 4: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add components/offline-banner.tsx "app/(main)/layout.tsx"
git commit -m "feat: add offline detection banner in main layout"
```

---

### Task 13: Final Integration — Update Panda Moods in Pages

**Files:**
- Modify: `app/(main)/home/page.tsx` (celebration: `mood="proud"`, `celebrating`)
- Modify: `app/(main)/breathe/page.tsx` (exhale: `mood="calm"`)
- Modify: `app/(main)/journey/page.tsx` (milestone: `mood="proud"`)

**Step 1: Home celebration uses proud panda**

In `app/(main)/home/page.tsx`, change the celebration `CoachMascot` (line 250):
```tsx
<CoachMascot size={56} mood="proud" celebrating={showCelebration} />
```

**Step 2: Journey milestone uses proud panda**

In `app/(main)/journey/page.tsx`, change the milestone `CoachMascot` (line 488):
```tsx
<CoachMascot size={36} mood="proud" />
```

**Step 3: Breathe page already updated in Task 4**

(Already set `breathPhase === "exhale" ? "calm"` in Task 4.)

**Step 4: Verify build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -5`
Expected: Build succeeds.

**Step 5: Commit**

```bash
cd /Users/axel/Desktop/out-app
git add app/(main)/home/page.tsx app/(main)/journey/page.tsx
git commit -m "feat: use new panda moods — proud on celebration, calm on exhale"
```

---

### Task 14: Final Build Verification + Push

**Step 1: Full build**

Run: `cd /Users/axel/Desktop/out-app && npx next build 2>&1 | tail -20`
Expected: Build succeeds with 0 errors.

**Step 2: Verify all changes committed**

Run: `cd /Users/axel/Desktop/out-app && git status`
Expected: Working tree clean.

**Step 3: Push to main**

Run: `cd /Users/axel/Desktop/out-app && git push origin main`

---

## Summary of All Commits

| # | Message | Files |
|---|---------|-------|
| 1 | fix: re-enable pinch-to-zoom for accessibility (WCAG) | layout.tsx |
| 2 | fix: respect prefers-reduced-motion for all animations | globals.css |
| 3 | feat: expand panda moods — calm, excited, sleepy, proud + celebration hat | coach-mascot.tsx |
| 4 | feat: responsive breathing gradients that shift within each phase | breathe/page.tsx, globals.css |
| 5 | feat: add CSS confetti burst component | confetti.tsx, globals.css |
| 6 | feat: add reusable empty state SVG illustrations | empty-state-illustration.tsx |
| 7 | feat: add empty state illustrations + confetti on check-in celebration | brotherhood, journey, music, home |
| 8 | feat: add floating music action button on home page | home/page.tsx |
| 9 | feat: onboarding back button + pillar philosophy step | onboarding/page.tsx |
| 10 | feat: add route-level + global error boundaries | error.tsx, global-error.tsx |
| 11 | feat: specific error messages with retry for check-in, coach, music | home, coach, music |
| 12 | feat: add offline detection banner in main layout | offline-banner.tsx, layout.tsx |
| 13 | feat: use new panda moods — proud on celebration, calm on exhale | home, journey |
| 14 | (push to main) | — |
