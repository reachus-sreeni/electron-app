/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0f17",
        "bg-header": "#070e17",
        "bg-slate": "#0f1420",
        card: "#131a26",
        border: "#1f2937",
        "border-soft": "#2d3748",
        button: "#202632",
        "text-primary": "#f1f5f9",
        "text-secondary": "#cbd5e1",
        "text-muted": "#9ca3af",
        "text-locked": "#4b5563",
        green: "#22c55e",
        "green-soft": "#86efac",
        "green-bg": "#111625",
        blue: "#3b82f6",
        indigo: "#6366f1",
        "indigo-light": "#eef2ff",
        purple: "#a78bfa",
        yellow: "#f6e05e",
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
