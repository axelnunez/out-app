# UX Fixes Design — 2026-02-20

## Issues

1. Panda mascot looks awful (Lottie JSON too primitive)
2. Breathing text stays static (should scale with orb)
3. Breathing page ignores dark/light mode
4. Panda doesn't guide through breathing or app
5. Coach voice output non-functional locally
6. Login says "sign up" — should be "log in" only (invite-only app)
7. Spotify search broken

## Design

### 1. SVG Panda Mascot
- Remove lottie-react, delete Lottie JSON files
- Build polished kawaii SVG panda in coach-mascot.tsx
- CSS keyframes: idle bob + blink, thinking head tilt, speaking speed-up
- Same props: size, mood, speaking, className

### 2. Breathing Text Scales
- Apply same scale transform to text overlay as orb
- Font size interpolates: 18px exhaled → 26px inhaled

### 3. Breathing Dark/Light Mode
- Use useTheme() hook
- Light mode: soft blue/teal gradients on light bg
- Dark mode: keep current deep space gradients
- Conditional text colors

### 4. Panda Breathing Guide
- Phase-specific guidance text with fade transitions
- Panda mood changes per phase

### 5. Coach Voice
- Add ELEVENLABS_API_KEY to .env.local
- Voice toggle defaults ON, auto-speaks responses

### 6. Login Copy
- "log in with google" / "log in with email"
- Footer: "invitation only — request access"

### 7. Spotify Search
- Test API directly, surface errors to UI
- Fix credential or network issues
