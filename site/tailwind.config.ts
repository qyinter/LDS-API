import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "var(--c-bg)",
        card: "var(--c-card)",
        code: "var(--c-code)",
        border: "var(--c-border)",
        dim: "var(--c-dim)",
        dimmer: "var(--c-dimmer)",
        accent: "var(--c-accent)",
        "accent-light": "var(--c-accent-light)",
        "sidebar-bg": "var(--c-sidebar-bg)",
        "t-green": "var(--c-green)",
        "t-red": "var(--c-red)",
        "t-yellow": "var(--c-yellow)",
        "t-blue": "var(--c-blue)",
        "t-orange": "var(--c-orange)",
        "t-cyan": "var(--c-cyan)",
      },
      fontFamily: {
        mono: ["'SF Mono'", "'Fira Code'", "'JetBrains Mono'", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
}
export default config
