import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#f8fafc",
        surface: {
          DEFAULT: "#ffffff",
          secondary: "#f1f5f9",
          hover: "#f0f7ff",
          border: "#e2e8f0",
          "border-subtle": "#f1f5f9",
        },
        brand: {
          50: "#f0f8ff",
          100: "#e0f2fe",
          200: "#bae6fd",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0284c7", // Azure Blue
          600: "#007fff", // Vibrant Azure
          700: "#0369a1",
          800: "#075985",
          900: "#0c4a6e",
        },
        status: {
          emerging: "#0284c7",
          growing: "#16a34a",
          stable: "#d97706",
          declining: "#e11d48",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px -3px rgba(0, 127, 255, 0.25)",
        "glow-azure": "0 0 25px -4px rgba(2, 132, 199, 0.35)",
        card: "0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px -1px rgba(0, 0, 0, 0.05)",
      },
    },
  },
  plugins: [],
};

export default config;
