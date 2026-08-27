import type { Config } from "tailwindcss";

/**
 * Warm ink and aged paper, lifted by three period pigments.
 *
 * The accents are chosen to sit naturally beside sepia — antique brass,
 * oxblood, and verdigris are all desaturated, aged colours, so they add life
 * without breaking the vintage register the way a saturated hue would.
 *
 * Each accent carries a job rather than decorating:
 *   brass      — interactive and emphatic: links, marks, key figures
 *   oxblood    — hazard: cautions and pitfalls
 *   verdigris  — confirmation: checkpoints and practice notes
 *
 * The `-700` step of each clears 4.5:1 on paper and is the floor for text.
 */

const ink = {
  950: "#0d0c0a", // code surfaces
  900: "#16150f", // headings, primary fills
  800: "#201e18",
  700: "#2b2822", // body text
  600: "#3d3931",
  500: "#5a554a", // secondary copy — 6.6:1 on paper
  400: "#6f6a5e", // small labels — 4.8:1 on paper
  300: "#8f8879", // decorative / large text only
  200: "#b3ac9b",
  100: "#cfc8b6",
};

const paper = {
  50: "#fbf9f3", // raised surfaces
  100: "#f5f2e9", // page ground
  200: "#ece8db", // recessed bands
  300: "#e0dacb", // hairlines
  400: "#d0c9b6", // stronger rules
};

/** Antique brass — gilt lettering, foil stamping. 700 is 4.7:1 on paper. */
const brass = {
  900: "#4a3612",
  800: "#6b4c1c",
  700: "#8a6524",
  600: "#a67c3d",
  500: "#bd9455",
  400: "#d0ae78",
  300: "#e3cda6",
  200: "#f0e4cb",
  100: "#f7f0e2",
};

/** Oxblood — bookbinding leather, red ink. 700 is 6.8:1 on paper. */
const oxblood = {
  900: "#4a1d16",
  800: "#6b2a20",
  700: "#8c3a2e",
  600: "#a84c3d",
  500: "#c06855",
  300: "#e5c4bb",
  200: "#f2ded8",
  100: "#f9eeea",
};

/** Verdigris — patinated copper, oxidised brass. 700 is 5.3:1 on paper. */
const verdigris = {
  900: "#1e3b36",
  800: "#2b524b",
  700: "#3d6b63",
  600: "#4f8479",
  500: "#6b9f93",
  300: "#b8d4cd",
  200: "#d9e8e4",
  100: "#eef5f3",
};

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
        /* `text-primary` marks icons and accents in brass; the primary *button*
           overrides to solid ink in button.tsx, which stays more authoritative
           than a gilt fill. */
        primary: {
          DEFAULT: brass[700],
          foreground: paper[50],
        },
        accent: {
          DEFAULT: verdigris[700],
          foreground: paper[50],
        },

        /* Section bands: barely-there tints of the three pigments. */
        wash: {
          sky: verdigris[100],
          lime: brass[100],
          mint: verdigris[100],
          azure: brass[100],
        },

        code: {
          DEFAULT: ink[950],
          head: ink[800],
          border: ink[700],
        },

        ring: brass[600],
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        /* Hero: a vignette warmed with a hint of brass at the crown. */
        "band-wash":
          "radial-gradient(ellipse 120% 90% at 50% -10%, #fdfaf1 0%, #f7f1e2 40%, #efe9d9 72%, #e8e2d1 100%)",
        "band-rule":
          "linear-gradient(90deg, #16150f 0%, #8a6524 40%, #3d6b63 72%, #b3ac9b 100%)",
      },
      boxShadow: {
        card: "0 1px 2px rgba(43, 40, 34, 0.05)",
        lift: "0 2px 6px rgba(43, 40, 34, 0.07), 0 10px 24px rgba(43, 40, 34, 0.06)",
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
