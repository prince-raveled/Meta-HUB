import { cn } from "@/lib/utils";

/*
 * The site mark: a genome ring. Four arcs cycle round a circular genome (the
 * dotted ring) with chords across it, the way a Circos plot draws links
 * between loci. Geometry is the original logo's (200-unit viewBox); colours
 * come from --logo-* in globals.css, so the mark switches between its
 * light-background and dark-background versions with the theme.
 *
 * Colours are set through `style`, not presentation attributes: an SVG
 * attribute like fill="var(--x)" is not CSS and is not resolved everywhere.
 */

const ARCS = [
  { d: "M103.07 12.05 A88 88 0 0 1 184.15 125.73 L167.99 136.15 L163.12 119.3 A66 66 0 0 0 102.3 34.04 L117.32 24.97 Z", colour: "var(--logo-teal)" },
  { d: "M172.96 149.21 A88 88 0 0 1 80.2 185.74 L68.68 170.34 L85.15 164.31 A66 66 0 0 0 154.72 136.91 L154.45 154.45 Z", colour: "var(--logo-orange)" },
  { d: "M56 176.21 A88 88 0 0 1 12.33 107.67 L23.42 91.95 L34.25 105.75 A66 66 0 0 0 67 157.16 L49.48 158.11 Z", colour: "var(--logo-blue)" },
  { d: "M13.92 81.7 A88 88 0 0 1 77.22 15 L94.63 23.19 L82.92 36.25 A66 66 0 0 0 35.44 86.28 L29.12 69.91 Z", colour: "var(--logo-pink)" },
];

const CHORDS = [
  { d: "M129.57 64.76 Q107.81 101.73 111.91 144.43", colour: "var(--logo-teal)", ends: [[129.57, 64.76], [111.91, 144.43]] },
  { d: "M107.99 145.3 Q93.45 104.59 60.16 77", colour: "var(--logo-orange)", ends: [[107.99, 145.3], [60.16, 77]] },
  { d: "M56.77 115.73 Q94.34 94.34 115.73 56.77", colour: "var(--logo-blue)", ends: [[56.77, 115.73], [115.73, 56.77]] },
];

export function GenomeRingMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("shrink-0", className)}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {ARCS.map((arc) => (
        <path key={arc.d} d={arc.d} style={{ fill: arc.colour }} />
      ))}
      <circle
        cx="100"
        cy="100"
        r="56"
        strokeWidth="2.5"
        strokeDasharray="1 7"
        style={{ stroke: "var(--logo-ink)" }}
      />
      {CHORDS.map((chord) => (
        <g key={chord.d}>
          <path d={chord.d} strokeWidth="5.5" style={{ stroke: chord.colour }} />
          {chord.ends.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="5" style={{ fill: "var(--logo-ink)" }} />
          ))}
        </g>
      ))}
    </svg>
  );
}
