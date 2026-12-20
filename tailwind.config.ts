import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: "#eef2f8",
          100: "#d7e0ee",
          200: "#b0c1dd",
          300: "#8aa2cc",
          400: "#5c7cb3",
          500: "#3d5c94",
          600: "#2c4573",
          700: "#1f3357",
          800: "#16243f",
          900: "#0c1626",
          950: "#070d17",
        },
        gold: {
          50: "#fdf8ec",
          100: "#f9edc9",
          200: "#f2d98e",
          300: "#eabf52",
          400: "#e2a82b",
          500: "#c8891b",
          600: "#a66a16",
          700: "#824e16",
          800: "#6b3f18",
          900: "#5a3518",
        },
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px 0 rgb(15 23 42 / 0.04), 0 4px 16px -4px rgb(15 23 42 / 0.08)",
        soft: "0 1px 3px 0 rgb(15 23 42 / 0.06)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
