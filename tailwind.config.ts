import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#EEF2FA",
          100: "#E3EAF4",
          200: "#C5D2EA",
          500: "#294CB4",
          600: "#2B4590",
          700: "#253C80",
          800: "#1D2F66",
          900: "#15234C",
        },
        sale: "#EE313C",
        ink: "#2A2B2A",
        muted: "#6D7278",
        line: "#E5E7EB",
        surface: "#F4F4F4",
        mist: "#F2F4F7",
        success: "#108474",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "sans-serif"],
      },
      borderRadius: {
        card: "10px",
      },
      boxShadow: {
        card: "0 1px 3px rgba(16, 24, 40, 0.06), 0 1px 2px rgba(16, 24, 40, 0.04)",
        lift: "0 10px 30px rgba(37, 60, 128, 0.12)",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        marquee: "marquee 35s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
