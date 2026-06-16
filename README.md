# MetaLearn

A modern, production-quality web application for teaching **Shotgun Metagenomics Analysis** from beginner to research level.

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React
- ShadCN-style UI components

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home
│   ├── learn/              # Learning portal (MDX-ready)
│   ├── workflow/           # Pipeline explorer
│   ├── tools/              # Tool documentation
│   ├── research/           # Research-level content
│   └── about/              # About page
├── components/             # Reusable UI components
├── data/content.ts         # Centralized content data
├── lib/utils.ts            # Utility functions
└── types/index.ts          # TypeScript interfaces
```

## Pages

| Route | Description |
|-------|-------------|
| `/` | Homepage with hero, workflow, learning paths, tools |
| `/learn` | Documentation-style learning portal |
| `/workflow` | Interactive pipeline explorer |
| `/tools` | Tool documentation index |
| `/tools/[id]` | Individual tool pages |
| `/research` | Research-level resources |
| `/about` | About MetaLearn |

## Design

Dark futuristic biotech theme with cyan, purple, and teal accents on `#050816` background. Glassmorphism cards, gradient glows, particle effects, and smooth Framer Motion animations.
