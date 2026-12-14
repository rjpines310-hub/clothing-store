/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: "#36454F",
        ivory: "#FFFDF0",
        beige: "#F5F1E9",
        taupe: "#8B7D7B",
        obsidian: "#1C1C1C",
        sage: "#A3B18A",
        crimson: "#9B2226",
        gold: "#B89B6A",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["Playfair Display", "ui-serif", "Georgia", "serif"],
      },
      letterSpacing: {
        luxe: "0.3em",
      },
      transitionTimingFunction: {
        luxe: "cubic-bezier(0.22, 1, 0.36, 1)",
        "in-out-luxe": "cubic-bezier(0.76, 0, 0.24, 1)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s cubic-bezier(0.22, 1, 0.36, 1) both",
        "slide-up": "slideUp 0.8s cubic-bezier(0.22, 1, 0.36, 1) both",
        "letter-up": "letterUp 1.1s cubic-bezier(0.22, 1, 0.36, 1) both",
        "ken-burns": "kenBurns 18s ease-out both",
        marquee: "marquee 35s linear infinite",
        "marquee-reverse": "marquee 35s linear infinite reverse",
        shimmer: "shimmer 1.6s linear infinite",
        "spin-slow": "spin 18s linear infinite",
        float: "float 6s ease-in-out infinite",
        "scroll-cue": "scrollCue 2.2s cubic-bezier(0.76, 0, 0.24, 1) infinite",
        "bag-bump": "bagBump 0.6s cubic-bezier(0.22, 1, 0.36, 1)",
        "hero-wipe": "heroWipe 1.5s cubic-bezier(0.76, 0, 0.24, 1) both",
        "hero-zoom": "heroZoom 9s cubic-bezier(0.22, 1, 0.36, 1) both",
        "hero-progress": "heroProgress 7s linear both",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        letterUp: {
          "0%": { transform: "translateY(110%) rotate(6deg)" },
          "100%": { transform: "translateY(0) rotate(0)" },
        },
        kenBurns: {
          "0%": { transform: "scale(1.25)" },
          "100%": { transform: "scale(1.05)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        scrollCue: {
          "0%": { transform: "scaleY(0)", transformOrigin: "top" },
          "45%": { transform: "scaleY(1)", transformOrigin: "top" },
          "55%": { transform: "scaleY(1)", transformOrigin: "bottom" },
          "100%": { transform: "scaleY(0)", transformOrigin: "bottom" },
        },
        heroWipe: {
          "0%": { clipPath: "inset(100% 0 0 0)" },
          "100%": { clipPath: "inset(0 0 0 0)" },
        },
        heroZoom: {
          "0%": { transform: "scale(1.3)" },
          "100%": { transform: "scale(1.04)" },
        },
        heroProgress: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        bagBump: {
          "0%, 100%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.35)" },
        },
      },
    },
  },
  plugins: [],
}
