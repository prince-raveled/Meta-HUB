import type { Config } from "tailwindcss";



const config: Config = {

  darkMode: ["class"],

  content: [

    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",

    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",

    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",

  ],

  theme: {

    extend: {

      colors: {

        background: "#040810",

        foreground: "#f0f4f8",

        card: {

          DEFAULT: "rgba(12, 18, 32, 0.75)",

          foreground: "#f0f4f8",

        },

        primary: {

          DEFAULT: "#22d3ee",

          foreground: "#040810",

        },

        secondary: {

          DEFAULT: "#a855f7",

          foreground: "#f0f4f8",

        },

        accent: {

          DEFAULT: "#14b8a6",

          foreground: "#040810",

        },

        muted: {

          DEFAULT: "#0f172a",

          foreground: "#94a3b8",

        },

        border: "rgba(34, 211, 238, 0.12)",

        ring: "#22d3ee",

        coral: {

          DEFAULT: "#e85d4c",

          dark: "#8b2e22",

        },

        amber: {

          warm: "#d4a574",

        },

        rose: {

          glow: "#e91e8c",

        },

      },

      fontFamily: {

        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],

        mono: ["var(--font-geist-mono)", "monospace"],

      },

      backgroundImage: {

        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",

        "glow-coral": "radial-gradient(circle at center, rgba(232, 93, 76, 0.15) 0%, transparent 70%)",

        "glow-amber": "radial-gradient(circle at center, rgba(212, 165, 116, 0.12) 0%, transparent 70%)",

        "glow-cyan": "radial-gradient(circle at center, rgba(34, 211, 238, 0.2) 0%, transparent 70%)",

        "glow-purple": "radial-gradient(circle at center, rgba(168, 85, 247, 0.18) 0%, transparent 70%)",

        "hero-overlay":

          "linear-gradient(105deg, rgba(4,8,16,0.94) 0%, rgba(4,8,16,0.78) 42%, rgba(4,8,16,0.4) 72%, rgba(4,8,16,0.2) 100%)",

      },

      animation: {

        float: "float 6s ease-in-out infinite",

        "pulse-glow": "pulse-glow 4s ease-in-out infinite",

        "gradient-shift": "gradient-shift 8s ease infinite",

      },

      keyframes: {

        float: {

          "0%, 100%": { transform: "translateY(0px)" },

          "50%": { transform: "translateY(-20px)" },

        },

        "pulse-glow": {

          "0%, 100%": { opacity: "0.35" },

          "50%": { opacity: "0.7" },

        },

        "gradient-shift": {

          "0%, 100%": { backgroundPosition: "0% 50%" },

          "50%": { backgroundPosition: "100% 50%" },

        },

      },

    },

  },

  plugins: [],

};



export default config;

