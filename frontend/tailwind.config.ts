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
        background: "#F5F7F8",
        surface: {
          DEFAULT: "#FFFFFF",
          secondary: "#F5F7F8",
          hover: "#F0F4F6",
          border: "#E5E9ED",
          "border-subtle": "#EDF1F4",
        },
        navy: {
          DEFAULT: "#142B45",
          hover: "#1C3A5C",
        },
        teal: {
          DEFAULT: "#168C83",
          hover: "#12756E",
        },
        brand: {
          50: "#EEF6F6",
          100: "#D5EAE8",
          200: "#ADD6D2",
          300: "#7BBAB4",
          400: "#479D95",
          500: "#168C83",
          600: "#142B45",
          700: "#102339",
          800: "#0C1B2C",
          900: "#08121E",
        },
        status: {
          emerging: "#168C83",
          growing: "#16865B",
          stable: "#C28A35",
          declining: "#D44D4D",
        },
      },
      fontFamily: {
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px 0 rgba(24, 36, 51, 0.04)",
      },
    },
  },
  plugins: [],
};

export default config;
