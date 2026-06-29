/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg:              "var(--bg)",
        "bg-header":     "var(--bg-header)",
        "bg-slate":      "var(--bg-slate)",
        card:            "var(--card)",
        border:          "var(--border)",
        "border-soft":   "var(--border-soft)",
        button:          "var(--button)",
        "text-primary":  "var(--text-primary)",
        "text-secondary":"var(--text-secondary)",
        "text-muted":    "var(--text-muted)",
        "text-locked":   "var(--text-locked)",
        green:           "var(--green)",
        "green-soft":    "var(--green-soft)",
        "green-bg":      "var(--green-bg)",
        blue:            "var(--blue)",
        indigo:          "var(--indigo)",
        "indigo-light":  "var(--indigo-light)",
        purple:          "var(--purple)",
        yellow:          "var(--yellow)",
        red:             "var(--red)",
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "sans-serif"],
        mono: ["JetBrains Mono", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};
