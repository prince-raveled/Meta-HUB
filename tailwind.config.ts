import type { Config } from "tailwindcss";

/**
 * Two themes over one set of role names.
 *
 * Every colour is a CSS variable holding an "R G B" triplet, defined per theme
 * in src/app/globals.css, so opacity modifiers like `bg-primary/10` keep
 * working. A scale step names a role, not a lightness: `ink-700` is body text,
 * `paper-100` is the page ground, `brass-700` is accent text that must clear
 * 4.5:1. Each theme picks its own value for every role, which is why the ~400
 * call sites needed no edits when the dark theme arrived.
 *
 * Dark (default) — the lab: blue-black ground, cool grey ink, and
 * bioluminescent accents.
 * Light — the original print look: warm ink and aged paper.
 *
 * Each accent carries a job rather than decorating:
 *   brass      — interactive and emphatic. Dark: cyan.  Light: antique brass.
 *   oxblood    — hazard: cautions, pitfalls. Dark: rose. Light: oxblood.
 *   verdigris  — confirmation: checkpoints, practice notes. Dark: lime.
 *                Light: verdigris.
 */

const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (name: string, steps: number[]) =>
  Object.fromEntries(steps.map((step) => [step, v(`${name}-${step}`)]));

const ink = scale("ink", [950, 900, 800, 700, 600, 500, 400, 300, 200, 100]);
const paper = scale("paper", [50, 100, 200, 300, 400]);
const brass = scale("brass", [900, 800, 700, 600, 500, 400, 300, 200, 100]);
const oxblood = scale("oxblood", [900, 800, 700, 600, 500, 300, 200, 100]);
const verdigris = scale("verdigris", [900, 800, 700, 600, 500, 300, 200, 100]);

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink,
        paper,
        brass,
        oxblood,
        verdigris,

        background: paper[100],
        foreground: ink[900],

        surface: {
          DEFAULT: paper[50],
          strong: paper[200],
        },
        border: {
          DEFAULT: paper[300],
          strong: paper[400],
        },
        muted: {
          DEFAULT: paper[200],
          foreground: ink[500],
        },
        subtle: ink[400],

        /* `brand` is the interactive accent. Retained as a name so the ~60
           existing call sites did not need rewriting. */
        brand: {
          DEFAULT: brass[600],
          strong: brass[700],
          ink: brass[900],
          soft: brass[100],
        },
        /* `text-primary` marks icons and accents; `bg-primary` is the solid
           primary action, with `primary-foreground` on top of it. */
        primary: {
          DEFAULT: brass[700],
          foreground: paper[50],
        },
        accent: {
          DEFAULT: verdigris[700],
          foreground: paper[50],
        },

        /* Section bands: barely-there tints. Their own variables, so the dark
           theme can keep them neutral instead of inheriting an accent hue. */
        wash: {
          sky: v("wash-sky"),
          lime: v("wash-lime"),
          mint: v("wash-mint"),
          azure: v("wash-azure"),
        },

        /* Code surfaces stay dark in both themes, so they get their own set
           rather than borrowing page roles that flip between themes. */
        code: {
          DEFAULT: v("code-bg"),
          head: v("code-head"),
          border: v("code-border"),
          fg: v("code-fg"),
          bright: v("code-bright"),
          chrome: v("code-chrome"),
          gutter: v("code-gutter"),
          comment: v("code-comment"),
          operator: v("code-operator"),
          command: v("code-command"),
          flag: v("code-flag"),
          variable: v("code-variable"),
          string: v("code-string"),
          number: v("code-number"),
          accent: v("code-accent"),
          ok: v("code-ok"),
        },

        ring: brass[600],

        /* Section labels above headings: magenta in both themes. */
        eyebrow: v("eyebrow"),
        /* One accent per figure, for rows of stats and similar sets. */
        highlight: {
          cyan: v("hl-cyan"),
          magenta: v("hl-magenta"),
          violet: v("hl-violet"),
          lime: v("hl-lime"),
          amber: v("hl-amber"),
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "band-wash": "var(--band-wash)",
        "band-rule": "var(--band-rule)",
        "rule-short": "var(--rule-short)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
        lift: "var(--shadow-lift)",
        glow: "var(--shadow-glow)",
      },
      borderRadius: {
        DEFAULT: "2px",
        md: "2px",
        lg: "3px",
        xl: "3px",
        "2xl": "4px",
      },
      letterSpacing: {
        title: "0.14em",
      },
    },
  },
  plugins: [],
};

export default config;
