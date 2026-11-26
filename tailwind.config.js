/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        popover: "hsl(var(--popover))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        sidebar: {
          DEFAULT: "hsl(var(--sidebar))",
          foreground: "hsl(var(--sidebar-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          border: "hsl(var(--sidebar-border))",
        },
        // Figma design tokens
        accent: "#bd1316", // --color-accent / bg-primary / border-accent
        ink: "#000000", // --color-bg-inverse / text-inverse / border-default
        cream: "#fff9e7", // --color-text-primary / bg-light
      },
      fontFamily: {
        display: ["Phudu", "system-ui", "sans-serif"],
        body: ["Poppins", "system-ui", "sans-serif"],
      },
      fontSize: {
        // Phudu Black ramp (size, { lineHeight, letterSpacing })
        display: ["118px", { lineHeight: "101px", letterSpacing: "-1.18px" }],
        "heading-xl": ["72px", { lineHeight: "72px", letterSpacing: "-1px" }],
        "heading-64": ["64px", { lineHeight: "64px", letterSpacing: "-0.8px" }],
        "heading-l": ["48px", { lineHeight: "52px", letterSpacing: "-0.5px" }],
        "heading-m": ["32px", { lineHeight: "38px", letterSpacing: "-0.3px" }],
        "heading-s": ["24px", { lineHeight: "28px", letterSpacing: "-0.2px" }],
        caption: ["16px", { lineHeight: "1.5", letterSpacing: "0.2px" }],
      },
      spacing: {
        // --spacing-* tokens
        "3xs": "4px",
        "2xs": "8px",
        xs: "12px",
        sm: "16px",
        md: "24px",
        xl: "40px",
        "2xl": "48px",
        "4xl": "80px",
        "5xl": "96px",
        "6xl": "160px",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        pill: "999px",
      },
      maxWidth: {
        container: "1240px",
      },
    },
  },
  plugins: [],
};
