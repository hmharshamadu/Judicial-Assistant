import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: { "2xl": "1400px" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        base: "var(--font-size-base)",
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        brand: {
          purple: "hsl(var(--brand-purple))",
          blue: "hsl(var(--brand-blue))",
          pink: "hsl(var(--brand-pink))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px) scale(1) rotate(0deg)" },
          "33%": { transform: "translateY(-8px) scale(1.015) rotate(1deg)" },
          "66%": { transform: "translateY(-4px) scale(1.008) rotate(-0.5deg)" },
        },
        ripple: {
          "0%": { transform: "scale(0.85)", opacity: "0.5" },
          "100%": { transform: "scale(1.5)", opacity: "0" },
        },
        "thinking-dot": {
          "0%, 80%, 100%": { transform: "scale(0.6)", opacity: "0.4" },
          "40%": { transform: "scale(1)", opacity: "1" },
        },
        "message-in": {
          from: { opacity: "0", transform: "translateY(10px) scale(0.97)" },
          to: { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-in-left": {
          from: { opacity: "0", transform: "translateX(-24px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-right": {
          from: { opacity: "0", transform: "translateX(24px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.88)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "orb-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.6" },
          "50%": { transform: "scale(1.08)", opacity: "0.9" },
        },
        "orb-breathe": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.04)" },
        },
        "orb-hue": {
          "0%":   { filter: "saturate(1.1) brightness(1.05) hue-rotate(0deg)" },
          "33%":  { filter: "saturate(1.3) brightness(1.08) hue-rotate(15deg)" },
          "66%":  { filter: "saturate(1.2) brightness(1.06) hue-rotate(-10deg)" },
          "100%": { filter: "saturate(1.1) brightness(1.05) hue-rotate(0deg)" },
        },
        "orbit-cw": {
          from: { transform: "rotate(0deg)" },
          to:   { transform: "rotate(360deg)" },
        },
        "orbit-ccw": {
          from: { transform: "rotate(0deg)" },
          to:   { transform: "rotate(-360deg)" },
        },
        "dot-pulse": {
          "0%, 100%": { opacity: "0.5", transform: "scale(1)" },
          "50%":      { opacity: "1",   transform: "scale(1.6)" },
        },
        "ring-spin": {
          "0%":   { transform: "rotate3d(1, 0.3, 0.2, 0deg)   scale(1)" },
          "50%":  { transform: "rotate3d(1, 0.3, 0.2, 180deg) scale(1.04)" },
          "100%": { transform: "rotate3d(1, 0.3, 0.2, 360deg) scale(1)" },
        },
        "ring-spin2": {
          "0%":   { transform: "rotate3d(0.2, 1, 0.5, 0deg)   scale(1)" },
          "50%":  { transform: "rotate3d(0.2, 1, 0.5, 180deg) scale(1.03)" },
          "100%": { transform: "rotate3d(0.2, 1, 0.5, 360deg) scale(1)" },
        },
        "plasma-shift": {
          "0%":   { backgroundPosition: "0% 50%",   filter: "hue-rotate(0deg)   brightness(1.1)" },
          "33%":  { backgroundPosition: "60% 30%",  filter: "hue-rotate(25deg)  brightness(1.2)" },
          "66%":  { backgroundPosition: "100% 70%", filter: "hue-rotate(-15deg) brightness(1.15)" },
          "100%": { backgroundPosition: "0% 50%",   filter: "hue-rotate(0deg)   brightness(1.1)" },
        },
        "glow-pulse": {
          "0%, 100%": { opacity: "0.55", transform: "scale(1)" },
          "50%":      { opacity: "0.85", transform: "scale(1.08)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 7s cubic-bezier(0.45,0.05,0.55,0.95) infinite",
        ripple: "ripple 3.5s cubic-bezier(0.4,0,0.6,1) infinite",
        "fade-in-up": "fade-in-up 0.4s ease-out forwards",
        "fade-in": "fade-in 0.4s ease-out forwards",
        "slide-in-left": "slide-in-left 0.6s cubic-bezier(0.22,1,0.36,1) forwards",
        "slide-in-right": "slide-in-right 0.6s cubic-bezier(0.22,1,0.36,1) forwards",
        "scale-in": "scale-in 0.5s cubic-bezier(0.22,1,0.36,1) forwards",
        "orb-pulse": "orb-pulse 4s ease-in-out infinite",
        "orb-breathe": "orb-breathe 5s ease-in-out infinite",
        "orb-hue": "orb-hue 8s ease-in-out infinite",
        "orbit-cw": "orbit-cw 12s linear infinite",
        "orbit-ccw": "orbit-ccw 18s linear infinite",
        "dot-pulse": "dot-pulse 2.5s ease-in-out infinite",
        "ring-spin":    "ring-spin  7s  cubic-bezier(0.4,0,0.6,1) infinite",
        "ring-spin2":   "ring-spin2 11s cubic-bezier(0.4,0,0.6,1) infinite",
        "plasma-shift": "plasma-shift 6s ease-in-out infinite",
        "glow-pulse":   "glow-pulse 4s ease-in-out infinite",
        "thinking-dot": "thinking-dot 1.4s ease-in-out infinite",
        "message-in": "message-in 0.3s ease-out forwards",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
