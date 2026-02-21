# React Native Migration Design

## Overview

Migrate the OUT wellness app from Next.js (web PWA) to Expo (React Native) targeting iOS App Store, Android, and web from a single codebase. Replace all Next.js API routes with Supabase Edge Functions.

## Decision: Why This Approach

- **Expo + Expo Router** for the frontend — file-based routing, same mental model as Next.js
- **NativeWind v4** for styling — Tailwind classes carry over, minimal rewrite
- **Supabase Edge Functions** for the backend — eliminates Next.js server entirely
- **Single codebase** scales to iOS, Android, and web

## Tech Stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 52 |
| Routing | Expo Router v4 |
| Styling | NativeWind v4 (Tailwind for RN) |
| Auth | `@supabase/supabase-js` + `expo-secure-store` |
| Icons | `lucide-react-native` |
| Charts | `victory-native` or `react-native-gifted-charts` |
| Animations | `react-native-reanimated` |
| Font | DM Sans via `expo-font` |
| Audio | `expo-av` |
| Haptics | `expo-haptics` |
| Push | `expo-notifications` + APNs |
| Voice TTS | `expo-speech` |
| Voice STT | `@react-native-voice/voice` |
| Storage | `expo-secure-store` (tokens), `@react-native-async-storage/async-storage` (prefs) |
| Backend | Supabase Edge Functions (Deno) |

## Project Structure

```
out-app/
├── app/                          # Expo Router (file-based)
│   ├── _layout.tsx               # Root layout — fonts, theme, auth guard
│   ├── index.tsx                  # Landing/redirect
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── onboarding.tsx
│   │   └── invite/[code].tsx
│   └── (main)/
│       ├── _layout.tsx           # Tab navigator + bottom nav
│       ├── home.tsx
│       ├── coach.tsx
│       ├── breathe.tsx
│       ├── brotherhood.tsx
│       ├── journey.tsx
│       ├── music.tsx
│       └── settings.tsx
├── components/
│   ├── ring.tsx
│   ├── coach-mascot.tsx
│   ├── fade-in.tsx
│   ├── confetti.tsx
│   └── empty-state-illustration.tsx
├── hooks/
│   ├── use-auth.ts
│   ├── use-tts.ts
│   └── use-speech-recognition.ts
├── lib/
│   ├── supabase.ts               # Supabase client with expo-secure-store
│   ├── constants.ts
│   ├── coach-prompt.ts
│   └── utils.ts
├── theme/
│   ├── colors.ts
│   ├── spacing.ts
│   ├── typography.ts
│   └── index.ts                  # ThemeProvider
├── assets/
│   └── fonts/
│       └── DMSans-*.ttf
└── supabase/
    └── functions/
        ├── check-in/
        ├── check-in-today/
        ├── coach/
        ├── tts/
        ├── spotify-search/
        ├── song-today/
        ├── song-circle/
        ├── circle/
        ├── challenge/
        ├── react/
        ├── journey-score/
        ├── invite/
        ├── notifications/
        ├── onboarding-complete/
        └── user/
```

## Screen Migration Map

| Current (Next.js) | New (Expo Router) | Key Changes |
|---|---|---|
| `app/(main)/home/page.tsx` | `app/(main)/home.tsx` | div→View, p→Text, NativeWind classes stay |
| `app/(main)/coach/page.tsx` | `app/(main)/coach.tsx` | expo-speech + @react-native-voice/voice |
| `app/(main)/breathe/page.tsx` | `app/(main)/breathe.tsx` | expo-av for tones, reanimated for orb |
| `app/(main)/brotherhood/page.tsx` | `app/(main)/brotherhood.tsx` | Fetch calls → Edge Functions |
| `app/(main)/journey/page.tsx` | `app/(main)/journey.tsx` | recharts → victory-native |
| `app/(main)/music/page.tsx` | `app/(main)/music.tsx` | Linking.openURL for Spotify deep links |
| `app/(main)/settings/page.tsx` | `app/(main)/settings.tsx` | expo-notifications replaces Web Push |
| `app/(auth)/onboarding/page.tsx` | `app/(auth)/onboarding.tsx` | expo-auth-session for Google OAuth |
| `app/(auth)/invite/[code]/page.tsx` | `app/(auth)/invite/[code].tsx` | Dynamic route works identically |

## API Migration: Next.js → Supabase Edge Functions

All 14 API routes move to Supabase Edge Functions (Deno/TypeScript).

Key differences in Deno:
- `@anthropic-ai/sdk` → Anthropic REST API via fetch() or Deno-compatible SDK
- `web-push` → Deno-compatible push library or raw HTTP to FCM/APNs
- `@supabase/ssr` → supabase.auth.getUser() from JWT in Authorization header
- No NextResponse — return standard Response objects
- Env vars via Deno.env.get() instead of process.env

Auth pattern: each function extracts JWT from Authorization header, Supabase validates and returns user.

## Theme System

Color tokens (identical to current):

| Token | Light | Dark |
|---|---|---|
| background | #F5F5F0 | #0D1117 |
| card | #FFFFFF | #161B22 |
| foreground | #1A1A1A | #E6E6E6 |
| accent | #0088AA | #00AACC |
| muted | #8A8A8A | #6B7280 |
| green | #2D8B4E | #3FB068 |
| red | #C43C3C | #F87171 |
| orange | #D4760A | #FBBF24 |

Dark mode: useColorScheme() + AsyncStorage persistence. NativeWind dark: prefix.

Font: DM Sans (400, 500, 600, 700, 800) via expo-font. No exceptions.

Spacing: card-padding 16px, section-gap 24px. Border radii: card 18px, btn 14px, pill 20px.

## Native Platform Features

| Feature | Web (Current) | Native (New) |
|---|---|---|
| Push | Web Push API (limited iOS) | expo-notifications + APNs |
| Haptics | navigator.vibrate (no iOS) | expo-haptics (Taptic Engine) |
| Audio | Web Audio API | expo-av |
| Voice Input | Web Speech API | @react-native-voice/voice |
| Voice Output | ElevenLabs + browser TTS | expo-speech + ElevenLabs via expo-av |
| Secure Storage | localStorage | expo-secure-store (Keychain) |
| Deep Linking | N/A | expo-linking (out:// scheme) |
| Offline | Service Worker | AsyncStorage + offline queue |
| Biometrics | N/A | expo-local-authentication (future) |
| App Icon/Splash | PWA manifest | Native icon + expo-splash-screen |

## What Carries Over Directly

- All business logic (streak calc, wellness score, mood mapping, coach prompt)
- TypeScript types and interfaces
- Supabase queries — identical syntax, same DB, same RLS
- Design tokens (colors, spacing, radii)
- State management patterns (useState/useEffect)
- Component architecture

## What Gets Rewritten

- All JSX (HTML elements → RN primitives)
- CSS animations → react-native-reanimated
- API routes → Supabase Edge Functions (Deno)
- Audio/haptics/push → native Expo modules
- Navigation → Expo Router tabs

## Migration Order

Phase 1 — Foundation + Home screen (proof of concept):
1. Scaffold Expo project with Expo Router, NativeWind, DM Sans
2. Set up Supabase client with expo-secure-store
3. Build ThemeProvider (light/dark, color tokens)
4. Build shared components: Ring, CoachMascot, FadeIn, BottomNav
5. Build Home screen (mood, pillars, wellness ring, check-in)
6. Create first Edge Functions: check-in, check-in-today
7. Wire end-to-end — working check-in on iOS Simulator

Phase 2 — remaining screens, one at a time.

## iOS App Store Requirements

- Apple Developer Account ($99/year)
- EAS Build for code signing + TestFlight
- Privacy nutrition labels + data collection disclosure
- Crisis resources (988, Crisis Text Line) are a positive signal for review
