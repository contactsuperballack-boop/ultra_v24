import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "var(--primary)",
          blue: "var(--brand-blue)",
          navy: "var(--brand-navy)",
          gold: "var(--brand-gold)",
          ink: "#000E27",
          soft: "#E8EFFE",
        },
        trust: "var(--trust)",
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        border: "var(--border)",
        input: "var(--input)",
        primary: { DEFAULT: "var(--primary)", foreground: "var(--primary-foreground)" },
        secondary: { DEFAULT: "var(--secondary)", foreground: "var(--secondary-foreground)" },
        muted: { DEFAULT: "var(--muted)", foreground: "var(--muted-foreground)" },
        accent: { DEFAULT: "var(--accent)", foreground: "var(--accent-foreground)" },
        destructive: { DEFAULT: "var(--destructive)", foreground: "var(--destructive-foreground)" },
        emerald: {
          50: "#F1F5FF", 100: "#E8EFFE", 200: "#C7D7FD", 300: "#9DB8FB", 400: "#5C86F5",
          500: "#2F6BEF", 600: "#1B5FEF", 700: "#0B3FB0", 800: "#1055EA", 900: "#0B2A5A",
        },
        teal: {
          50: "#EFF3F9", 100: "#DCE5F2", 200: "#B9C9E3", 300: "#8FA8CF", 400: "#5F7FB3",
          500: "#3A5C99", 600: "#1F4580", 700: "#123A78", 800: "#0B2A5A", 900: "#071C3D",
        },
        amber: { 500: "#D2A03E" },
      },
      fontFamily: {
        display: ["var(--font-manrope)", "Manrope", "sans-serif"],
        sans: ["var(--font-dm-sans)", "DM Sans", "sans-serif"],
        mono: ["var(--font-plex-mono)", "IBM Plex Mono", "monospace"],
      },
      borderRadius: {
        xl: "calc(var(--radius) - 2px)",
        "2xl": "var(--radius)",
        "3xl": "calc(var(--radius) + 6px)",
      },
      boxShadow: {
        card: "0 1px 2px rgb(11 42 90 / 4%), 0 8px 24px rgb(11 42 90 / 4%)",
      },
    },
  },
  plugins: [],
};
export default config;
