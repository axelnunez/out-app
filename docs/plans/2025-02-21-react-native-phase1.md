# React Native Migration — Phase 1 Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Scaffold a new Expo project with Expo Router, NativeWind, Supabase auth, theme system, shared components, and a fully working Home screen (check-in) backed by Supabase Edge Functions.

**Architecture:** Fresh Expo SDK 52 project using file-based routing (Expo Router v4), NativeWind v4 for Tailwind-in-RN styling, Supabase as the sole backend (auth + DB + Edge Functions). The existing Next.js app at `/Users/axel/Desktop/out-app` is the reference — we port business logic and design tokens, rewrite the UI layer.

**Tech Stack:** Expo SDK 52, Expo Router v4, NativeWind v4, React Native Reanimated, react-native-svg, @supabase/supabase-js, expo-secure-store, expo-font (DM Sans), lucide-react-native, TypeScript

---

### Task 1: Scaffold Expo Project

**Files:**
- Create: `/Users/axel/Desktop/out-native/` (new project root)

**Step 1: Create the Expo project**

```bash
cd /Users/axel/Desktop
npx create-expo-app@latest out-native --template default
```

**Step 2: Verify project runs**

```bash
cd /Users/axel/Desktop/out-native
npx expo start
```

Expected: Expo dev server starts, default template renders.

**Step 3: Commit**

```bash
cd /Users/axel/Desktop/out-native
git init
git add -A
git commit -m "feat: scaffold Expo project from default template"
```

---

### Task 2: Install Core Dependencies

**Files:**
- Modify: `/Users/axel/Desktop/out-native/package.json`

**Step 1: Install NativeWind + Tailwind**

```bash
cd /Users/axel/Desktop/out-native
npx expo install nativewind tailwindcss
```

**Step 2: Install Supabase + auth storage**

```bash
cd /Users/axel/Desktop/out-native
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage expo-secure-store
```

**Step 3: Install UI dependencies**

```bash
cd /Users/axel/Desktop/out-native
npx expo install react-native-svg react-native-reanimated lucide-react-native expo-font expo-haptics expo-splash-screen
```

**Step 4: Install dev dependencies**

```bash
cd /Users/axel/Desktop/out-native
npm install -D tailwindcss@^3.4
```

**Step 5: Commit**

```bash
cd /Users/axel/Desktop/out-native
git add -A
git commit -m "feat: install core dependencies — NativeWind, Supabase, RN SVG, Reanimated"
```

---

### Task 3: Configure NativeWind + Tailwind

**Files:**
- Create: `/Users/axel/Desktop/out-native/tailwind.config.ts`
- Create: `/Users/axel/Desktop/out-native/global.css`
- Modify: `/Users/axel/Desktop/out-native/metro.config.js`
- Create: `/Users/axel/Desktop/out-native/nativewind-env.d.ts`

**Step 1: Create tailwind.config.ts**

Port the design tokens from the existing app. This file mirrors `/Users/axel/Desktop/out-app/tailwind.config.ts`.

```typescript
// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--color-bg)",
        card: "var(--color-card)",
        foreground: "var(--color-text)",
        accent: "var(--color-accent)",
        "accent-light": "var(--color-accent-light)",
        muted: "var(--color-muted)",
        border: "var(--color-border)",
        green: "var(--color-green)",
        red: "var(--color-red)",
        orange: "var(--color-orange)",
      },
      borderRadius: {
        card: "18px",
        btn: "14px",
        pill: "20px",
      },
      fontFamily: {
        sans: ["DMSans", "system-ui", "sans-serif"],
      },
      spacing: {
        "card-padding": "16px",
        "section-gap": "24px",
      },
    },
  },
  plugins: [],
};
export default config;
```

**Note on CSS variables in NativeWind:** NativeWind v4 supports CSS custom properties via `global.css`. The `var(--color-*)` tokens work the same as web Tailwind — NativeWind resolves them at build time on native.

**Step 2: Create global.css**

Port the CSS variables from `/Users/axel/Desktop/out-app/app/globals.css`.

```css
/* global.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --color-bg: #F5F5F0;
  --color-card: #FFFFFF;
  --color-text: #1A1A1A;
  --color-accent: #0088AA;
  --color-accent-light: #00AACC;
  --color-accent-bg: #E6F4F8;
  --color-muted: #8A8A8A;
  --color-border: #E8E8E4;
  --color-green: #2D8B4E;
  --color-green-bg: #E8F5EC;
  --color-red: #C43C3C;
  --color-red-bg: #FFEBEE;
  --color-orange: #D4760A;
  --color-orange-bg: #FFF3E0;
  --color-nav-bg: rgba(255, 255, 255, 0.92);
}

.dark {
  --color-bg: #0D1117;
  --color-card: #161B22;
  --color-text: #E6E6E6;
  --color-accent: #00AACC;
  --color-accent-light: #00CCEE;
  --color-accent-bg: rgba(0, 170, 204, 0.09);
  --color-muted: #6B7280;
  --color-border: #21262D;
  --color-green: #3FB068;
  --color-green-bg: rgba(63, 176, 104, 0.09);
  --color-red: #F87171;
  --color-red-bg: rgba(248, 113, 113, 0.09);
  --color-orange: #FBBF24;
  --color-orange-bg: rgba(251, 191, 36, 0.09);
  --color-nav-bg: rgba(13, 17, 23, 0.92);
}
```

**Step 3: Configure Metro for NativeWind**

```javascript
// metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

module.exports = withNativeWind(config, { input: "./global.css" });
```

**Step 4: Create NativeWind type declarations**

```typescript
// nativewind-env.d.ts
/// <reference types="nativewind/types" />
```

**Step 5: Verify NativeWind works**

Update `app/index.tsx` temporarily:

```tsx
import { View, Text } from "react-native";
import "../global.css";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-foreground text-lg font-semibold">NativeWind works</Text>
    </View>
  );
}
```

Run: `npx expo start` — verify text renders with correct colors.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: configure NativeWind v4 with design tokens from OUT web app"
```

---

### Task 4: Set Up DM Sans Font

**Files:**
- Create: `/Users/axel/Desktop/out-native/assets/fonts/` (download DM Sans TTF files)
- Modify: `/Users/axel/Desktop/out-native/app/_layout.tsx`

**Step 1: Download DM Sans font files**

Download from Google Fonts or copy from system. Need these weights:
- DMSans-Regular.ttf (400)
- DMSans-Medium.ttf (500)
- DMSans-SemiBold.ttf (600)
- DMSans-Bold.ttf (700)
- DMSans-ExtraBold.ttf (800)

Place in `/Users/axel/Desktop/out-native/assets/fonts/`.

**Step 2: Load fonts in root layout**

```tsx
// app/_layout.tsx
import { useEffect } from "react";
import { Stack } from "expo-router";
import { useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import "../global.css";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    DMSans: require("../assets/fonts/DMSans-Regular.ttf"),
    "DMSans-Medium": require("../assets/fonts/DMSans-Medium.ttf"),
    "DMSans-SemiBold": require("../assets/fonts/DMSans-SemiBold.ttf"),
    "DMSans-Bold": require("../assets/fonts/DMSans-Bold.ttf"),
    "DMSans-ExtraBold": require("../assets/fonts/DMSans-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}
```

**Step 3: Verify font renders**

Update `app/index.tsx` to show text with `className="font-sans"` — confirm DM Sans is applied.

**Step 4: Commit**

```bash
git add -A
git commit -m "feat: load DM Sans font via expo-font — no exceptions"
```

---

### Task 5: Set Up Supabase Client

**Files:**
- Create: `/Users/axel/Desktop/out-native/lib/supabase.ts`
- Create: `/Users/axel/Desktop/out-native/.env`

**Step 1: Create .env file**

```
EXPO_PUBLIC_SUPABASE_URL=<copy from /Users/axel/Desktop/out-app/.env.local>
EXPO_PUBLIC_SUPABASE_ANON_KEY=<copy from /Users/axel/Desktop/out-app/.env.local>
```

**Step 2: Create Supabase client with secure storage**

Port from `/Users/axel/Desktop/out-app/lib/supabase.ts` — swap `createBrowserClient` for `createClient` with `AsyncStorage`.

```typescript
// lib/supabase.ts
import { AppState, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Auto-refresh tokens when app comes to foreground
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (state) => {
    if (state === "active") {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
```

**Step 3: Verify Supabase connects**

In `app/index.tsx`, add a test query:

```tsx
useEffect(() => {
  supabase.auth.getSession().then(({ data }) => {
    console.log("Supabase connected, session:", data.session ? "yes" : "no");
  });
}, []);
```

Run the app and check console output for "Supabase connected".

**Step 4: Commit**

```bash
git add lib/supabase.ts
git commit -m "feat: configure Supabase client with AsyncStorage for React Native"
```

(Do NOT commit `.env` — add it to `.gitignore`.)

---

### Task 6: Set Up Expo Router File Structure

**Files:**
- Create: `/Users/axel/Desktop/out-native/app/(auth)/_layout.tsx`
- Create: `/Users/axel/Desktop/out-native/app/(main)/_layout.tsx`
- Create: `/Users/axel/Desktop/out-native/app/(main)/home.tsx` (placeholder)
- Create: `/Users/axel/Desktop/out-native/app/(main)/breathe.tsx` (placeholder)
- Create: `/Users/axel/Desktop/out-native/app/(main)/coach.tsx` (placeholder)
- Create: `/Users/axel/Desktop/out-native/app/(main)/brotherhood.tsx` (placeholder)
- Create: `/Users/axel/Desktop/out-native/app/(main)/journey.tsx` (placeholder)
- Modify: `/Users/axel/Desktop/out-native/app/_layout.tsx`
- Modify: `/Users/axel/Desktop/out-native/app/index.tsx`

**Step 1: Create (main) tab layout**

This replaces the `BottomNav` component from web — Expo Router has built-in tab navigation.

```tsx
// app/(main)/_layout.tsx
import { Tabs } from "expo-router";
import {
  Home,
  Wind,
  MessageCircle,
  Users,
  BarChart3,
} from "lucide-react-native";

const ACCENT = "#0088AA";
const MUTED = "#8A8A8A";

export default function MainLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: MUTED,
        tabBarLabelStyle: {
          fontFamily: "DMSans-SemiBold",
          fontSize: 10,
        },
        tabBarStyle: {
          borderTopColor: "#E8E8E4",
          backgroundColor: "rgba(255, 255, 255, 0.92)",
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "home",
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="breathe"
        options={{
          title: "breathe",
          tabBarIcon: ({ color, size }) => <Wind size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="coach"
        options={{
          title: "coach",
          tabBarIcon: ({ color, size }) => (
            <MessageCircle size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="brotherhood"
        options={{
          title: "crew",
          tabBarIcon: ({ color, size }) => <Users size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="journey"
        options={{
          title: "stats",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
```

**Step 2: Create placeholder screens**

Each placeholder follows this pattern:

```tsx
// app/(main)/home.tsx
import { View, Text } from "react-native";

export default function HomeScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-background">
      <Text className="text-foreground text-lg font-sans">home</Text>
    </View>
  );
}
```

Repeat for `breathe.tsx`, `coach.tsx`, `brotherhood.tsx`, `journey.tsx`.

**Step 3: Create (auth) layout**

```tsx
// app/(auth)/_layout.tsx
import { Stack } from "expo-router";

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

**Step 4: Update root index to redirect**

```tsx
// app/index.tsx
import { Redirect } from "expo-router";

export default function Index() {
  return <Redirect href="/(main)/home" />;
}
```

**Step 5: Verify tab navigation works**

Run `npx expo start` — all 5 tabs should render with icons, tapping switches between placeholder screens.

**Step 6: Commit**

```bash
git add -A
git commit -m "feat: set up Expo Router with 5-tab navigation matching web app"
```

---

### Task 7: Port Shared Components — Ring

**Files:**
- Create: `/Users/axel/Desktop/out-native/components/ring.tsx`

**Step 1: Port Ring component**

Convert from web SVG to react-native-svg. Port from `/Users/axel/Desktop/out-app/components/ring.tsx`.

```tsx
// components/ring.tsx
import { type ReactNode } from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";

type RingProps = {
  value: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  children?: ReactNode;
};

export function Ring({
  value,
  size = 80,
  strokeWidth = 6,
  color = "#0088AA",
  trackColor = "#E8E8E4",
  children,
}: RingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset =
    circumference -
    (Math.min(Math.max(value, 0), 100) / 100) * circumference;

  return (
    <View style={{ width: size, height: size, position: "relative" }}>
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        {/* track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* progress */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </Svg>
      {children && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {children}
        </View>
      )}
    </View>
  );
}
```

**Step 2: Test Ring in home screen**

Temporarily render `<Ring value={75} />` in `home.tsx` to verify it displays correctly.

**Step 3: Commit**

```bash
git add components/ring.tsx
git commit -m "feat: port Ring component to react-native-svg"
```

---

### Task 8: Port Shared Components — FadeIn

**Files:**
- Create: `/Users/axel/Desktop/out-native/components/fade-in.tsx`

**Step 1: Port FadeIn with Reanimated**

Convert from CSS transitions to react-native-reanimated. Port from `/Users/axel/Desktop/out-app/components/fade-in.tsx`.

```tsx
// components/fade-in.tsx
import { type ReactNode, useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from "react-native-reanimated";

type FadeInProps = {
  children: ReactNode;
  delay?: number;
};

export function FadeIn({ children, delay = 0 }: FadeInProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(12);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.ease) })
    );
    translateY.value = withDelay(
      delay,
      withTiming(0, { duration: 500, easing: Easing.out(Easing.ease) })
    );
  }, [delay, opacity, translateY]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.View style={animatedStyle}>{children}</Animated.View>;
}
```

**Step 2: Commit**

```bash
git add components/fade-in.tsx
git commit -m "feat: port FadeIn component to react-native-reanimated"
```

---

### Task 9: Port Shared Components — CoachMascot

**Files:**
- Create: `/Users/axel/Desktop/out-native/components/coach-mascot.tsx`

**Step 1: Port CoachMascot SVG**

Convert from web SVG to react-native-svg. This is the largest component — port from `/Users/axel/Desktop/out-app/components/coach-mascot.tsx`. The SVG structure stays identical, but use RN SVG primitives (`Svg`, `Circle`, `Ellipse`, `Path`, `G`, `Line`, `Text as SvgText`, `Polygon`, `Defs`, `RadialGradient`, `Stop`).

Key differences:
- No `<filter>` support in RN SVG — remove drop shadow, use RN `style.shadowColor` on the wrapper `View` instead
- No `<animateTransform>` in RN SVG — use `react-native-reanimated` for the bob animation
- `className` for speaking dots → use `Animated.View` with reanimated bounce

The SVG body (circles, ellipses, paths for ears, eyes, nose, mouth, paws, blush) ports 1:1. Just swap lowercase tag names for PascalCase imports from `react-native-svg`.

**Step 2: Verify mascot renders**

Temporarily render `<CoachMascot mood="happy" size={80} />` in `home.tsx`.

**Step 3: Commit**

```bash
git add components/coach-mascot.tsx
git commit -m "feat: port CoachMascot SVG panda to react-native-svg + reanimated"
```

---

### Task 10: Port Utility Files

**Files:**
- Create: `/Users/axel/Desktop/out-native/lib/utils.ts`
- Create: `/Users/axel/Desktop/out-native/lib/constants.ts`

**Step 1: Port utils.ts**

```typescript
// lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function nanoid(length = 8): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}
```

Note: `crypto.getRandomValues` may not be available on all RN environments — use `Math.random` fallback.

**Step 2: Port constants.ts**

Copy directly from `/Users/axel/Desktop/out-app/lib/constants.ts` — it's pure TypeScript, no web APIs.

```typescript
// lib/constants.ts
export const APP_NAME = "out";

export const COLORS = {
  bg: "#F5F5F0",
  card: "#FFFFFF",
  text: "#1A1A1A",
  accent: "#0088AA",
  accentLight: "#00AACC",
  muted: "#8A8A8A",
  border: "#E8E8E4",
  green: "#2D8B4E",
  red: "#C43C3C",
  orange: "#D4760A",
} as const;

export const ROUTES = {
  home: "/(main)/home",
  breathe: "/(main)/breathe",
  coach: "/(main)/coach",
  crew: "/(main)/brotherhood",
  stats: "/(main)/journey",
  music: "/(main)/music",
  settings: "/(main)/settings",
  onboarding: "/(auth)/onboarding",
} as const;
```

Note: routes updated to match Expo Router format.

**Step 3: Install clsx + tailwind-merge**

```bash
npm install clsx tailwind-merge
```

**Step 4: Commit**

```bash
git add lib/utils.ts lib/constants.ts
git commit -m "feat: port utility files and constants"
```

---

### Task 11: Create Supabase Edge Function — check-in-today

**Files:**
- Create: `/Users/axel/Desktop/out-native/supabase/functions/check-in-today/index.ts`

This is the simpler of the two check-in functions. Port from `/Users/axel/Desktop/out-app/app/api/check-in/today/route.ts`.

**Step 1: Initialize Supabase functions directory**

```bash
cd /Users/axel/Desktop/out-native
mkdir -p supabase/functions/check-in-today
```

**Step 2: Write the Edge Function**

```typescript
// supabase/functions/check-in-today/index.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const today = new Date().toISOString().split("T")[0];

    const { data, error } = await supabase
      .from("check_ins")
      .select("*")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (error && error.code !== "PGRST116") {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ check_in: data || null }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("check-in-today error:", err);
    return new Response(
      JSON.stringify({ error: "internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
```

**Step 3: Create shared CORS headers**

```typescript
// supabase/functions/_shared/cors.ts
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};
```

**Step 4: Commit**

```bash
git add supabase/
git commit -m "feat: create check-in-today Supabase Edge Function"
```

---

### Task 12: Create Supabase Edge Function — check-in (POST)

**Files:**
- Create: `/Users/axel/Desktop/out-native/supabase/functions/check-in/index.ts`

Port from `/Users/axel/Desktop/out-app/app/api/check-in/route.ts`. This includes streak logic and milestone rewards.

**Step 1: Write the Edge Function**

```typescript
// supabase/functions/check-in/index.ts
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // User-scoped client (respects RLS)
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );

    // Admin client (bypasses RLS for streak updates)
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const today = new Date().toISOString().split("T")[0];

    const { data: existing } = await supabase
      .from("check_ins")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", today)
      .single();

    if (existing) {
      // Update existing check-in
      const { data, error } = await supabase
        .from("check_ins")
        .update({
          mood: body.mood,
          sleep: body.sleep ?? false,
          sleep_hours: body.sleep_hours,
          eat: body.eat ?? false,
          eat_quality: body.eat_quality,
          move: body.move ?? false,
          move_type: body.move_type,
          move_duration: body.move_duration,
        })
        .eq("id", existing.id)
        .select()
        .single();

      if (error) {
        return new Response(JSON.stringify({ error: error.message }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(
        JSON.stringify({ check_in: data, updated: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Insert new check-in
    const { data, error } = await supabase
      .from("check_ins")
      .insert({
        user_id: user.id,
        date: today,
        mood: body.mood,
        sleep: body.sleep ?? false,
        sleep_hours: body.sleep_hours,
        eat: body.eat ?? false,
        eat_quality: body.eat_quality,
        move: body.move ?? false,
        move_type: body.move_type,
        move_duration: body.move_duration,
      })
      .select()
      .single();

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- Streak logic ---
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    const { data: yesterdayCheckin } = await admin
      .from("check_ins")
      .select("id")
      .eq("user_id", user.id)
      .eq("date", yesterdayStr)
      .single();

    let newStreak: number;
    if (yesterdayCheckin) {
      const { data: profile } = await admin
        .from("users")
        .select("consecutive_checkins")
        .eq("id", user.id)
        .single();
      newStreak = (profile?.consecutive_checkins ?? 0) + 1;
    } else {
      newStreak = 1;
    }

    // Check for 30-day milestone
    let milestone = false;
    let milestoneMessage: string | null = null;
    const updates: Record<string, unknown> = {
      consecutive_checkins: newStreak,
    };

    if (newStreak > 0 && newStreak % 30 === 0) {
      milestone = true;
      milestoneMessage =
        "30 days. you earned a free month to give to someone.";

      const { data: currentUser } = await admin
        .from("users")
        .select("invite_codes_remaining, gift_months_available")
        .eq("id", user.id)
        .single();

      updates.invite_codes_remaining =
        (currentUser?.invite_codes_remaining ?? 0) + 1;
      updates.gift_months_available =
        (currentUser?.gift_months_available ?? 0) + 1;
    }

    await admin.from("users").update(updates).eq("id", user.id);

    const result: Record<string, unknown> = { check_in: data, created: true };
    if (milestone) {
      result.milestone = true;
      result.message = milestoneMessage;
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("check-in error:", err);
    return new Response(
      JSON.stringify({ error: "internal server error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
```

Note: Circle inactivity alerts are omitted from Phase 1 — will be added when Brotherhood screen is built.

**Step 2: Commit**

```bash
git add supabase/functions/check-in/
git commit -m "feat: create check-in POST Edge Function with streak + milestone logic"
```

---

### Task 13: Build the Home Screen

**Files:**
- Modify: `/Users/axel/Desktop/out-native/app/(main)/home.tsx`

**Step 1: Build the full Home screen**

Port from `/Users/axel/Desktop/out-app/app/(main)/home/page.tsx`. This is the largest single task. Key conversions:

- `<div>` → `<View>`
- `<p>`, `<span>`, `<h1>`, `<h2>` → `<Text>`
- `<button>` → `<Pressable>` or `<TouchableOpacity>`
- `<Link>` (next/link) → `<Link>` (expo-router) or `router.push()`
- `fetch("/api/check-in")` → `supabase.functions.invoke("check-in", { body })`
- `fetch("/api/check-in/today")` → `supabase.functions.invoke("check-in-today")`
- Tailwind classes stay via NativeWind (most carry over directly)
- `<input type="range">` → use `Slider` from `@react-native-community/slider`

The component structure, state management, and business logic (mood selection, habit toggles, save/update flow, celebration, streak display) all port directly — it's the same React hooks with different render primitives.

**Step 2: Install slider**

```bash
npx expo install @react-native-community/slider
```

**Step 3: Verify Home screen end-to-end**

- App loads → shows greeting, date, streak badge
- Tap mood → emoji highlights
- Toggle sleep/eat/move → checkboxes animate
- Tap "check in" → calls Edge Function → shows celebration with confetti
- Refresh → shows "checked in" state

**Step 4: Commit**

```bash
git add app/(main)/home.tsx
git commit -m "feat: build Home screen with mood, pillars, check-in, celebration"
```

---

### Task 14: Wire Up Edge Functions to Supabase

**Files:**
- No new files — deploy existing Edge Functions

**Step 1: Link Supabase project**

```bash
cd /Users/axel/Desktop/out-native
npx supabase link --project-ref <your-project-ref>
```

Get the project ref from your Supabase dashboard or from `/Users/axel/Desktop/out-app/.env.local` (it's the subdomain in SUPABASE_URL).

**Step 2: Set Edge Function secrets**

```bash
npx supabase secrets set SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

**Step 3: Deploy Edge Functions**

```bash
npx supabase functions deploy check-in-today
npx supabase functions deploy check-in
```

**Step 4: Test from the app**

Run the Expo app, perform a check-in, verify it writes to the database.

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: deploy check-in Edge Functions to Supabase"
```

---

### Task 15: Add Dark Mode Support

**Files:**
- Create: `/Users/axel/Desktop/out-native/hooks/use-theme.ts`
- Modify: `/Users/axel/Desktop/out-native/app/_layout.tsx`

**Step 1: Create useTheme hook**

```typescript
// hooks/use-theme.ts
import { useState, useEffect, useCallback } from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { colorScheme } from "nativewind";

type Theme = "light" | "dark" | "system";

const STORAGE_KEY = "out-theme";

export function useTheme() {
  const systemScheme = useSystemColorScheme();
  const [theme, setThemeState] = useState<Theme>("system");

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored === "light" || stored === "dark") {
        setThemeState(stored);
        colorScheme.set(stored);
      } else {
        setThemeState("system");
        colorScheme.set(systemScheme ?? "light");
      }
    });
  }, [systemScheme]);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      setThemeState(newTheme);
      if (newTheme === "system") {
        AsyncStorage.removeItem(STORAGE_KEY);
        colorScheme.set(systemScheme ?? "light");
      } else {
        AsyncStorage.setItem(STORAGE_KEY, newTheme);
        colorScheme.set(newTheme);
      }
    },
    [systemScheme]
  );

  const resolved =
    theme === "system" ? systemScheme ?? "light" : theme;

  return { theme, resolved, setTheme };
}
```

**Step 2: Initialize theme in root layout**

Update `app/_layout.tsx` to call `useTheme()` on mount so NativeWind picks up the stored preference.

**Step 3: Verify dark mode**

Toggle device to dark mode → app colors should switch to dark palette.

**Step 4: Commit**

```bash
git add hooks/use-theme.ts app/_layout.tsx
git commit -m "feat: add dark mode with AsyncStorage persistence"
```

---

### Task 16: Final Integration Test

**Step 1: Clean build**

```bash
cd /Users/axel/Desktop/out-native
npx expo start --clear
```

**Step 2: Verify checklist**

- [ ] App launches with DM Sans font
- [ ] Tab navigation works (5 tabs with icons)
- [ ] Home screen shows greeting, date, streak
- [ ] Mood selection highlights correctly
- [ ] Habit toggles work (sleep, eat, move)
- [ ] Wellness ring updates live
- [ ] Check-in saves to Supabase via Edge Function
- [ ] Celebration screen shows after first check-in
- [ ] Existing check-in loads on revisit
- [ ] Dark mode toggles correctly
- [ ] CoachMascot panda renders with animations
- [ ] FadeIn animations play on screen entry

**Step 3: Commit**

```bash
git add -A
git commit -m "feat: Phase 1 complete — Home screen end-to-end on Expo + Supabase Edge Functions"
```
