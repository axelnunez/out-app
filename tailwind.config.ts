import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "#001F3F",
        blue: "#0081CC",
        "light-gray": "#F5F5F5",
        gray: "#6B7280",
        green: "#22C55E",
        red: "#EF4444",
        amber: "#F59E0B",
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
        pill: "999px",
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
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
