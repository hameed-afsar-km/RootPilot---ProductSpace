import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: {
          DEFAULT: "rgba(255, 255, 255, 0.04)",
          strong: "rgba(255, 255, 255, 0.07)",
          border: "rgba(255, 255, 255, 0.08)",
          "border-hover": "rgba(255, 255, 255, 0.15)",
        },
        indigo: {
          950: "#0a0a12",
          900: "#0f0f1a",
          800: "#141425",
          700: "#1a1a30",
          600: "#20203a",
        },
        electric: {
          blue: "#6366f1",
          cyan: "#22d3ee",
          purple: "#a78bfa",
          violet: "#8b5cf6",
        },
        severity: {
          critical: "#ef4444",
          high: "#f97316",
          medium: "#facc15",
          low: "#22c55e",
        },
        glow: {
          blue: "rgba(99,102,241,0.12)",
          cyan: "rgba(34,211,238,0.12)",
          purple: "rgba(168,85,247,0.12)",
          red: "rgba(239,68,68,0.15)",
          green: "rgba(34,197,94,0.12)",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "glass-gradient": "linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.02), rgba(255,255,255,0.05))",
        "page-gradient": "linear-gradient(135deg, #0a0a12 0%, #0f0f1a 30%, #141425 60%, #0d0d1a 100%)",
      },
      boxShadow: {
        "glass": "0 8px 32px rgba(0,0,0,0.3)",
        "glass-lg": "0 12px 48px rgba(0,0,0,0.4)",
        "glow-blue": "0 0 24px rgba(99,102,241,0.12), 0 0 48px rgba(99,102,241,0.05)",
        "glow-cyan": "0 0 24px rgba(34,211,238,0.12), 0 0 48px rgba(34,211,238,0.05)",
        "glow-purple": "0 0 24px rgba(168,85,247,0.12), 0 0 48px rgba(168,85,247,0.05)",
        "glow-red": "0 0 24px rgba(239,68,68,0.15), 0 0 48px rgba(239,68,68,0.06)",
        "glow-green": "0 0 24px rgba(34,197,94,0.12), 0 0 48px rgba(34,197,94,0.05)",
        "card": "0 8px 32px rgba(0,0,0,0.3)",
        "card-hover": "0 12px 48px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.06)",
      },
      animation: {
        "pulse-slow": "pulse 3s ease-in-out infinite",
        "glow-pulse": "glow-pulse 2s ease-in-out infinite",
        "slide-in": "slideIn 0.3s ease-out",
        "fade-in": "fadeIn 0.4s ease-out",
        "shimmer": "shimmer 2s linear infinite",
        "spin-slow": "spin 8s linear infinite",
        "bounce-slow": "bounce 2s infinite",
        "float": "float 6s ease-in-out infinite",
      },
      keyframes: {
        "glow-pulse": {
          "0%, 100%": { opacity: "1", boxShadow: "0 0 10px rgba(99,102,241,0.3)" },
          "50%": { opacity: "0.7", boxShadow: "0 0 25px rgba(99,102,241,0.5)" },
        },
        slideIn: {
          from: { opacity: "0", transform: "translateX(-16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        fadeIn: {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      borderRadius: {
        "xl2": "0.75rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
