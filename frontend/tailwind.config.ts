import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // SAVERA Design System - extracted from mockup
        primary: {
          DEFAULT: "#6F93A1",
          50: "#f0f6f8",
          100: "#daeaf0",
          200: "#b8d6e1",
          300: "#8cb9c9",
          400: "#6F93A1",
          500: "#4A7B8C",
          600: "#3d6576",
          700: "#335462",
          800: "#2c4653",
          900: "#273c47",
        },
        accent: { DEFAULT: "#4A7B8C", foreground: "#ffffff" },
        success: { DEFAULT: "#10B981", foreground: "#ffffff" },
        warning: { DEFAULT: "#F59E0B", foreground: "#ffffff" },
        danger:  { DEFAULT: "#FF1717", foreground: "#ffffff" },
        teal: {
          DEFAULT: "#6F93A1",
          dark: "#4A7B8C",
          light: "#E8F4F7",
        },
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        card: {
          DEFAULT: "rgb(var(--card) / <alpha-value>)",
          foreground: "rgb(var(--card-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "rgb(var(--muted) / <alpha-value>)",
          foreground: "rgb(var(--muted-foreground) / <alpha-value>)",
        },
        border: "rgb(var(--border) / <alpha-value>)",
        input:  "rgb(var(--input) / <alpha-value>)",
        ring:   "rgb(var(--ring) / <alpha-value>)",
      },
      fontFamily: {
        body:    ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono:    ["ui-monospace", "JetBrains Mono", "monospace"],
      },
      borderRadius: {
        "4xl": "2rem",
        "3xl": "1.5rem",
        "2xl": "1rem",
        xl:    "0.75rem",
        lg:    "0.625rem",
        md:    "0.5rem",
        sm:    "0.375rem",
      },
      boxShadow: {
        "card":     "0 2px 16px rgba(111,147,161,0.10), 0 1px 4px rgba(0,0,0,0.04)",
        "card-lg":  "0 8px 32px rgba(111,147,161,0.15), 0 2px 8px rgba(0,0,0,0.06)",
        "card-lift":"0 12px 40px rgba(111,147,161,0.18), 0 4px 12px rgba(0,0,0,0.06)",
        "teal":     "0 4px 20px rgba(111,147,161,0.35)",
        "glass":    "0 8px 32px rgba(111,147,161,0.12), inset 0 1px 0 rgba(255,255,255,0.6)",
      },
      backgroundImage: {
        "gradient-teal":   "linear-gradient(135deg, #6F93A1 0%, #4A7B8C 100%)",
        "gradient-green":  "linear-gradient(135deg, #10B981 0%, #059669 100%)",
        "gradient-warn":   "linear-gradient(135deg, #FF1717 0%, #cc0000 100%)",
        "gradient-card":   "linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(248,252,253,0.95) 100%)",
        "hero-bg":         "radial-gradient(ellipse at 70% 30%, #e8f4f7 0%, #f9fafb 60%)",
      },
      keyframes: {
        fadeIn:    { from: { opacity: "0", transform: "translateY(10px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideUp:   { from: { opacity: "0", transform: "translateY(24px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideLeft: { from: { opacity: "0", transform: "translateX(20px)" }, to: { opacity: "1", transform: "translateX(0)" } },
        scaleIn:   { from: { opacity: "0", transform: "scale(0.92)" }, to: { opacity: "1", transform: "scale(1)" } },
        bounceIn:  {
          "0%":   { opacity: "0", transform: "scale(0.6)" },
          "60%":  { opacity: "1", transform: "scale(1.08)" },
          "80%":  { transform: "scale(0.96)" },
          "100%": { transform: "scale(1)" },
        },
        float: {
          "0%,100%": { transform: "translateY(0px)" },
          "50%":     { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%":   { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pageEnter: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        pulse: { "0%,100%": { opacity: "1" }, "50%": { opacity: ".5" } },
      },
      animation: {
        "fade-in":    "fadeIn 0.35s ease-out both",
        "slide-up":   "slideUp 0.4s cubic-bezier(0.22,1,0.36,1) both",
        "slide-left": "slideLeft 0.35s cubic-bezier(0.22,1,0.36,1) both",
        "scale-in":   "scaleIn 0.3s cubic-bezier(0.34,1.56,0.64,1) both",
        "bounce-in":  "bounceIn 0.5s cubic-bezier(0.34,1.56,0.64,1) both",
        "float":      "float 3s ease-in-out infinite",
        "float-slow": "float 5s ease-in-out infinite",
        "shimmer":    "shimmer 1.6s linear infinite",
        "page-enter": "pageEnter 0.4s cubic-bezier(0.22,1,0.36,1) both",
        "pulse-slow": "pulse 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
