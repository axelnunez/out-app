# Aesthetics & UX Overhaul — Design Document

**Date:** 2026-02-20
**Status:** Approved
**Scope:** 12 improvements across aesthetics and user experience

---

## Aesthetics

### A. Panda Personality Expansion

Current: 2 moods (happy, thinking).
Target: 6 moods — `happy`, `thinking`, `calm`, `excited`, `sleepy`, `proud`.

| Mood | Eyes | Mouth | Extra | Usage |
|------|------|-------|-------|-------|
| calm | half-lidded peaceful | soft smile | — | breathing exhale phase |
| excited | extra-wide sparkly | open grin | faster bob | streaks, milestones |
| sleepy | droopy lids | small yawn | "zzz" floaters | late night, sleep pillar |
| proud | closed, content | big grin | tiny raised paw | check-in complete, 7-day streak |

Milestone celebration hat: tiny party hat SVG element shown at 7, 30, 90 day streaks.
All SVG-only, no external dependencies. Same props interface (size, mood, speaking, className).

### B. Breathing Page — Responsive Gradients

Current: static gradient per phase (same colors every session).
Target: gradients shift within each phase using CSS keyframe animation on `background-position`.

- Inhale: cool blue → soft lavender (warming as lungs fill)
- Hold: gentle shimmer/pulse, like light underwater
- Exhale: lavender → calm blue-grey (cooling back down)
- Dark mode: indigo → deep purple → midnight blue
- GPU-accelerated via `background-size` + `background-position` animation

### C. Empty State Illustrations

Current: text-only empty states.
Target: small inline SVG illustrations (~60-80px, monochrome accent-tinted, theme-aware).

| Location | Illustration |
|----------|-------------|
| Brotherhood locked | panda holding padlock, progress bar below |
| Brotherhood empty circle | two panda silhouettes with "+" between |
| Journey empty | panda watching seedling sprout |
| Music empty search | panda with headphones, floating notes |
| Coach first message | panda waving (extend existing) |

### D. Celebration Animations

- Confetti burst on check-in completion: CSS-only, 12-15 particles, accent/green/orange, 1.5s then fade
- Streak milestone toast: panda with celebration hat + confetti
- Habit pop enhanced: brief green color pulse behind icon on completion

---

## UX

### E. Music Floating Action Button

Current: music only accessible from home card or settings.
Target: floating music note button on home page.

- Position: bottom-right, above bottom nav (safe area aware)
- Size: 48×48px circle, accent gradient, white music note icon
- Pulse animation when no daily song selected
- Shows tiny album art thumbnail after song selection
- Only renders on home page

### F. Onboarding Back Button

Current: forward-only progression.
Target: back arrow on steps 2-8 (not splash).

- Top-left arrow icon, no text label
- Reverse fade transition
- State preserved on back navigation (name, mood, selections)

### G. Pillar Philosophy Screen

Current: pillars appear without context.
Target: new onboarding step after mood selection, before check-in time.

- Title: "three pillars of wellness"
- Three icons in row: Moon, Utensils, Dumbbell
- Copy: "sleep, eat real food, move your body — these three habits are the foundation. check one off each day."
- Auto-advance after 4s or tap to continue

### H. Error Boundaries

Current: zero error handling for React crashes.
Target: three-tier error boundary system.

1. **Global:** `app/(main)/error.tsx` — friendly screen with confused panda + reload button
2. **Route-level:** catches page crashes without killing bottom nav
3. **Coach-specific:** "the coach stepped away" message with retry

All error screens include panda mascot.

### I. Specific Error Messages + Retry

Current: generic "something went wrong" everywhere.
Target: contextual error messages with retry actions.

| Surface | Message | Action |
|---------|---------|--------|
| Music search | "couldn't search spotify — check your connection" | retry button |
| Coach send | "message didn't send" | tap-to-retry on bubble |
| Check-in save | "couldn't save your check-in" | retry, preserve selections |
| TTS failure | "voice unavailable, showing text" | small toast |

### J. Offline Detection

Current: no offline awareness.
Target: slim offline banner at top of screen.

- Uses `navigator.onLine` + `online`/`offline` events
- "you're offline — some features may not work"
- Slides down on disconnect, auto-dismisses on reconnect
- Non-blocking — user can still browse cached content
- Component: `components/offline-banner.tsx` in main layout

### K. Viewport Accessibility Fix

Change `userScalable: false` to `true`, remove `maximumScale: 1`.
One-line fix in `app/layout.tsx`.

### L. Reduced Motion Support

Add `@media (prefers-reduced-motion: reduce)` block in `globals.css`.

Disables: orb particles, panda bob, fade-in transitions, confetti, habit pop.
Keeps: color/opacity state changes.
Breathing orb falls back to simple opacity pulse.

---

## Files Affected

| File | Changes |
|------|---------|
| `components/coach-mascot.tsx` | 4 new moods, celebration hat, expanded SVG |
| `app/(main)/breathe/page.tsx` | responsive gradient keyframes |
| `app/(main)/home/page.tsx` | music FAB, confetti on check-in |
| `app/(main)/brotherhood/page.tsx` | SVG empty state illustrations |
| `app/(main)/journey/page.tsx` | SVG empty state illustration |
| `app/(main)/music/page.tsx` | SVG empty state, better error messages |
| `app/(main)/coach/page.tsx` | error boundary, retry on send failure |
| `app/(auth)/onboarding/page.tsx` | back button, pillar philosophy step |
| `app/(main)/error.tsx` | NEW — route error boundary |
| `app/global-error.tsx` | NEW — global error boundary |
| `components/offline-banner.tsx` | NEW — offline detection banner |
| `components/confetti.tsx` | NEW — CSS confetti burst |
| `components/empty-state-illustration.tsx` | NEW — reusable SVG illustrations |
| `app/(main)/layout.tsx` | add offline banner |
| `app/layout.tsx` | viewport fix |
| `app/globals.css` | responsive gradients, reduced motion, confetti keyframes |
