import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // semantic tokens (CSS variable driven, auto light/dark)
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
        // legacy aliases (keep so nothing breaks mid-migration)
        navy: "#001F3F",
        blue: "var(--color-accent)",
        "light-gray": "var(--color-bg)",
        gray: "var(--color-muted)",
        amber: "var(--color-orange)",
      },
      borderRadius: {
        card: "18px",
        btn: "14px",
        pill: "20px",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-fira)", "monospace"],
      },
      spacing: {
        "card-padding": "16px",
        "section-gap": "24px",
      },
      transitionDuration: {
        DEFAULT: "200ms",
      },
      transitionTimingFunction: {
        DEFAULT: "ease",
      },
    },
  },
  plugins: [],
};
export default config;
