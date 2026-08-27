# MetaLearn

A reference site documenting one shotgun metagenomics pipeline the way a
methods section should be written: exact commands, every parameter with the
reason it is set, objective quality gates, pinned software and database
versions, statistical guidance for compositional data, and a plain statement of
what the design cannot support.

## Getting started

```bash
npm install
```

```bash
npm run dev
```

Open [https://meta-hub-liard.vercel.app/]([http://localhost:3000](https://meta-hub-liard.vercel.app/)).

## Tech stack

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Framer Motion · lucide-react

## Design

Vintage print. Warm ink on aged paper, lifted by three period pigments. All
ramps live in `tailwind.config.ts`.

| Ramp | Range | Role |
|------|-------|------|
| `ink.950` → `ink.100` | `#0d0c0a` → `#cfc8b6` | Text, fills, code surfaces |
| `paper.50` → `paper.400` | `#fbf9f3` → `#d0c9b6` | Ground, panels, rules |
| `brass` | `#4a3612` → `#f7f0e2` | Interactive & emphatic — links, mark, key figures |
| `oxblood` | `#4a1d16` → `#f9eeea` | Hazard — cautions and pitfalls |
| `verdigris` | `#1e3b36` → `#eef5f3` | Confirmation — checkpoints, practice notes |

Both base ramps are deliberately **warm**. A true neutral grey reads as
"greyscale screenshot"; a slight yellow-brown bias reads as silver gelatin.

The accents are aged, desaturated pigments — antique brass, bookbinding
oxblood, patinated copper — so they add life without leaving the vintage
register the way a saturated hue would. Each carries a job rather than
decorating, and the `-700` step of each clears 4.5:1 on paper.

Key contrast points, all on `paper.100`:

| Token | Ratio |
|-------|-------|
| `foreground` (`ink.900`) | 16.3:1 |
| `muted.foreground` (`ink.500`) | 6.6:1 |
| `subtle` (`ink.400`) | 4.8:1 |

### Colour never carries meaning alone

Every distinction is encoded **twice** — pigment plus a redundant channel — so
it survives for readers who cannot separate the hues:

- **Callout severity**: pigment *and* rule weight. Brass hairline for an aside,
  heavy oxblood bar for a hazard, double rule for a pitfall, dashed verdigris
  for practice notes, dotted ink for citations.
- **Syntax highlighting**: pigment *and* weight/italic. Brass bold for the
  command, verdigris for flags, oxblood for literals, dim italic ink for
  comments. See `TOKEN_CLASS` in `CodeBlock.tsx`.
- **Pipeline phase badges**: pigment *and* fill. Solid for the core stages this
  site documents in full, outline for optional extensions it only surveys.
- **Photography** is duotoned via the `.duotone` utility so photos stay in
  register with the palette.

### Vintage treatment

- **Film grain**: an inline SVG `feTurbulence` tile fixed over the viewport at
  32% opacity, `mix-blend-mode: multiply` (`body::after`). No image request.
- **Playfair Display** for headings — high stroke contrast, the way film title
  cards were set. Body stays sans; a serif at small sizes costs readability on
  dense technical text.
- **Square corners** (2–4px). Vintage print has no soft radii.
- `.title-card` — wide-tracked uppercase, for intertitle-style labels.

Deliberately absent: glassmorphism, gradient headline text, coloured glow
shadows, particle canvases, scale-on-hover.

`.glass` is retained as the shared card class name so call sites did not all
need editing, but it renders as a plain printed panel. Same for the `glow`
button variant, which is now the solid primary action.

A monochrome audit snippet lives in the commit history — it flags any computed
colour whose channel spread exceeds 34, which catches stray hues that a class
grep would miss.

All ten routes pass WCAG AA contrast; there is an audit snippet in the commit
history if you need to re-run it after a palette change.

### Scroll reveal

Elements fade and rise once as they enter the viewport, then the page is a
plain static document — nothing loops or re-triggers on the way back up. See
`components/Reveal.tsx` and the `.reveal` rules in `globals.css`.

It is CSS transitions driven by `IntersectionObserver`, not a JS animation
library, for two reasons:

1. **The hidden start state is gated behind `:root.js`**, set by an inline
   script in the layout before first paint. If the bundle fails to load, every
   element renders fully visible rather than blank.
2. **Mapped lists stagger via CSS**, not per-item hooks — one observer on the
   container, each child offset by its own `--i`. A `.map()` cannot call a hook
   per item.

Three class names:

| Class | Use |
|-------|-----|
| `.reveal` | The observed container. Pair with `useRevealRef()` |
| `.reveal-item` | Staggered child. Set `--i` to its index |
| `.reveal-line` | Code lines. Set `--i`; container sets `--line-stagger` |

`prefers-reduced-motion` removes the transition entirely rather than shortening
it. framer-motion now only handles the two user-triggered interactions (mobile
menu, workflow panel).

`ParticleBackground.tsx`, `HeroBackground.tsx`, and `InfiniteMenu.tsx` are
retained but no longer imported anywhere.

## Routes

| Route | Purpose |
|-------|---------|
| `/` | Overview: what the pipeline measures, hardware requirements, tool index |
| `/learn` | Background concepts — data formats, archives, what each stage does |
| `/learn/[slug]` | Individual background article |
| `/workflow` | Twelve-stage pipeline explorer. Deep-linkable: `/workflow#host-removal` |
| `/tools` | Tool index |
| `/tools/[id]` | Per-tool reference: versions, parameters, biases, alternatives |
| `/methods` | Reproducibility record — versions, environments, QC gates, statistics, limitations, bibliography |
| `/research` | Extensions beyond read-based profiling: MAGs, AMR, strain profiling |
| `/about` | Scope, method, and what is deliberately out of scope |

## Where the content lives

All prose and pipeline content is data, not markup. Editing these files changes
the site; no component work is needed.

```
src/data/
├── site.ts         # Site config, comparison tables, phase ordering
├── content.ts      # Nav, tools (with parameters, caveats, alternatives), learn sections
├── pipeline.ts     # The 12 workflow steps: rationale, commands, checkpoints, caveats
├── references.ts   # Structured bibliography + BibTeX export
└── methods.ts      # Pinned versions, QC thresholds, limitations, methods paragraph
```

### Adding a citation

Add an entry to `src/data/references.ts`, then reference it by `id` from any
`citations: []` array in `content.ts` or `pipeline.ts`. It renders as a linked
chip and appears in the `/methods#bibliography` listing with BibTeX export.

### Adding a pipeline step

Append a `WorkflowStep` to `fullPipelineSteps` in `src/data/pipeline.ts`. The
optional `rationale`, `parameters`, `checkpoints`, `caveats`, `citations`, and
`runtime` fields each render their own section when present.

## Components worth knowing

| Component | Notes |
|-----------|-------|
| `CodeBlock` | Line numbers, wrap toggle, copy, and a dependency-free shell tokenizer. Pass `highlight={false}` for non-shell content |
| `ParameterTable` | Flag / value / rationale. `sensitive: true` marks result-affecting flags |
| `Callout` | `note`, `warning`, `pitfall`, `tip`, `citation` |
| `Cite` / `CitationList` / `Bibliography` | Citation rendering and BibTeX export |
| `TableOfContents` | Sticky section index with scroll-spy |

## Notes

- `src/components/InfiniteMenu.tsx` is vendored WebGL code and carries
  `@ts-nocheck` on line 1 — it must stay ahead of the `"use client"` directive
  or TypeScript ignores it. Its public props are typed so callers are checked.
- Run `npx tsc --noEmit` before committing; `next dev --turbopack` does not
  typecheck.
