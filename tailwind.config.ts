import type { Config } from "tailwindcss";

const withOpacity = (variable: string) => `rgb(var(${variable}) / <alpha-value>)`;

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Neon-red ramp — repointed so existing `primary-*` call sites adopt the new hue
        primary: {
          50: "#fff0f3",
          100: "#ffdbe3",
          200: "#ffb3c4",
          300: "#ff85a1",
          400: "#ff5378",
          500: "#ff2d55",
          600: "#ec1746",
          700: "#c60f39",
          800: "#9c0e30",
          900: "#710f26",
        },
        // Semantic surface + ink tokens (CSS-var driven, dark theme)
        bg: withOpacity("--color-bg"),
        surface: withOpacity("--color-surface"),
        "surface-raised": withOpacity("--color-surface-raised"),
        border: withOpacity("--color-border"),
        ink: withOpacity("--color-ink"),
        "ink-muted": withOpacity("--color-ink-muted"),
        // Neon accents
        "neon-red": withOpacity("--color-neon-red"),
        gold: withOpacity("--color-gold"),
        jade: withOpacity("--color-jade"),
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        brush: ["var(--font-brush)", "cursive"],
      },
      boxShadow: {
        "neon-red": "0 0 12px rgb(var(--color-neon-red) / 0.55), 0 0 32px rgb(var(--color-neon-red) / 0.28)",
        "neon-gold": "0 0 12px rgb(var(--color-gold) / 0.5), 0 0 32px rgb(var(--color-gold) / 0.25)",
        "neon-jade": "0 0 12px rgb(var(--color-jade) / 0.5), 0 0 32px rgb(var(--color-jade) / 0.25)",
      },
      animation: {
        "slide-in": "slideIn 0.3s ease-out",
        "slide-out": "slideOut 0.3s ease-in",
        "fade-in": "fadeIn 0.3s ease-out",
        "fade-out": "fadeOut 0.3s ease-in",
        "fade-in-up": "fadeInUp 0.5s ease-out",
        "scale-in": "scaleIn 0.3s ease-out",
        "bounce-in": "bounceIn 0.5s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        "pulse-once": "pulseOnce 0.6s ease-in-out",
        "success-bounce": "successBounce 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        "cart-badge-bounce": "cartBadgeBounce 0.5s ease-out",
        "wiggle": "wiggle 0.5s ease-in-out",
        "flicker": "flicker 1.6s ease-in-out 1",
        "glow-pulse": "glowPulse 3s ease-in-out infinite",
        "plus-one": "plusOne 0.7s ease-out forwards",
        "minus-one": "minusOne 0.7s ease-out forwards",
      },
      keyframes: {
        slideIn: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        slideOut: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(100%)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeOut: {
          "0%": { opacity: "1" },
          "100%": { opacity: "0" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.9)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        bounceIn: {
          "0%": { opacity: "0", transform: "scale(0.3)" },
          "50%": { opacity: "1", transform: "scale(1.05)" },
          "70%": { transform: "scale(0.9)" },
          "100%": { transform: "scale(1)" },
        },
        pulseOnce: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
        successBounce: {
          "0%": { transform: "scale(1)" },
          "25%": { transform: "scale(0.9)" },
          "50%": { transform: "scale(1.1)" },
          "75%": { transform: "scale(0.95)" },
          "100%": { transform: "scale(1)" },
        },
        cartBadgeBounce: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1)" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0deg)" },
          "25%": { transform: "rotate(-5deg)" },
          "75%": { transform: "rotate(5deg)" },
        },
        // Neon sign flicker on reveal
        flicker: {
          "0%, 100%": { opacity: "1" },
          "8%, 12%": { opacity: "0.3" },
          "20%": { opacity: "1" },
          "24%": { opacity: "0.5" },
          "28%": { opacity: "1" },
          "70%": { opacity: "0.85" },
        },
        // Short "+1" rising from a dish card's add button
        plusOne: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "20%": { opacity: "1", transform: "translateY(0)" },
          "100%": { opacity: "0", transform: "translateY(-14px)" },
        },
        // Short "−1" falling towards it when a dish is taken out
        minusOne: {
          "0%": { opacity: "0", transform: "translateY(-14px)" },
          "20%": { opacity: "1", transform: "translateY(-8px)" },
          "100%": { opacity: "0", transform: "translateY(6px)" },
        },
        // Breathing glow for accents
        glowPulse: {
          "0%, 100%": { filter: "brightness(1) drop-shadow(0 0 4px currentColor)" },
          "50%": { filter: "brightness(1.15) drop-shadow(0 0 10px currentColor)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
