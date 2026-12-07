import { LINE_COLOR, PIPELINE_RING } from "@/data/metroLayout";
import { cn } from "@/lib/utils";

/*
 * Small genome-ring glyphs, drawn from the site mark's own anatomy — a dotted
 * circular genome, coloured arcs on an outer ring, chords with dot ends —
 * in place of stock icons in boxes. Each one encodes something true:
 *
 *   PipelineGlyph  where a tool runs among the twelve steps (FastQC: three arcs)
 *   LevelGlyph     a learning path's level, one to three arcs and chords
 *   ProgressGlyph  how far along a sequence a step is, with its number inside
 *   ArcMark        a single arc, for inline lists
 *
 * All are decorative (aria-hidden); callers put the meaning in text.
 */

const C = 24; // centre of the 48-unit viewBox
const OUTER = 19;
const INNER = 12;

type Stroke = { from: number; to: number; colour: string };

/** A point on a circle; `t` is a fraction of a turn, 0 at the top, clockwise. */
function at(t: number, r: number) {
  const a = t * Math.PI * 2 - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
}

function arcPath(from: number, to: number, r = OUTER) {
  const [x0, y0] = at(from, r);
  const [x1, y1] = at(to, r);
  const large = to - from > 0.5 ? 1 : 0;
  return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/** A chord across the genome ring, bowed towards the centre like the mark's. */
function chordPath(from: number, to: number) {
  const [x0, y0] = at(from, INNER);
  const [x1, y1] = at(to, INNER);
  const qx = C + ((x0 + x1) / 2 - C) * 0.25;
  const qy = C + ((y0 + y1) / 2 - C) * 0.25;
  return { d: `M${x0.toFixed(2)} ${y0.toFixed(2)} Q${qx.toFixed(2)} ${qy.toFixed(2)} ${x1.toFixed(2)} ${y1.toFixed(2)}`, ends: [[x0, y0], [x1, y1]] as const };
}

interface RingGlyphProps {
  arcs?: Stroke[];
  chords?: Stroke[];
  /** Faint arcs drawn first, as the ring's empty slots. */
  track?: { from: number; to: number }[];
  label?: string;
  className?: string;
}

export function RingGlyph({ arcs = [], chords = [], track = [], label, className }: RingGlyphProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("shrink-0", className)}
      fill="none"
      strokeLinecap="round"
      aria-hidden="true"
      focusable="false"
    >
      {track.map((t) => (
        <path key={`t${t.from}`} d={arcPath(t.from, t.to)} strokeWidth="3.6" style={{ stroke: "rgb(var(--paper-400))" }} />
      ))}
      {arcs.map((a) => (
        <path key={`a${a.from}`} d={arcPath(a.from, a.to)} strokeWidth="4" style={{ stroke: a.colour }} />
      ))}
      <circle cx={C} cy={C} r={INNER} strokeWidth="1.5" strokeDasharray="0 3.5" style={{ stroke: "rgb(var(--ink-400))" }} />
      {chords.map((c) => {
        const { d, ends } = chordPath(c.from, c.to);
        return (
          <g key={`c${c.from}-${c.to}`}>
            <path d={d} strokeWidth="2.2" style={{ stroke: c.colour }} />
            {ends.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r="1.9" style={{ fill: "rgb(var(--ink-900))" }} />
            ))}
          </g>
        );
      })}
      {label && (
        <text
          x={C}
          y={C}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize="12"
          fontWeight="600"
          style={{ fill: "rgb(var(--ink-900))", fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}
        >
          {label}
        </text>
      )}
    </svg>
  );
}

const SLOT = 1 / PIPELINE_RING.length;
const GAP = 0.012;

/** Where a tool runs: its steps lit on a twelve-slot ring, linked by chords. */
export function PipelineGlyph({ stepIds, className }: { stepIds: readonly string[]; className?: string }) {
  const slots = PIPELINE_RING.map((step, i) => ({ ...step, from: i * SLOT + GAP, to: (i + 1) * SLOT - GAP }));
  const lit = slots.filter((s) => stepIds.includes(s.id));
  const mid = (s: (typeof slots)[number]) => (s.from + s.to) / 2;
  return (
    <RingGlyph
      className={className}
      track={slots.filter((s) => !stepIds.includes(s.id))}
      arcs={lit.map((s) => ({ from: s.from, to: s.to, colour: LINE_COLOR[s.line] }))}
      chords={lit.slice(1).map((s, i) => ({ from: mid(lit[i]), to: mid(s), colour: LINE_COLOR[lit[i].line] }))}
    />
  );
}

/** Where a tool runs, said in words for screen readers. */
export function pipelinePosition(stepIds: readonly string[]) {
  const n = PIPELINE_RING.map((s, i) => (stepIds.includes(s.id) ? i + 1 : 0)).filter(Boolean);
  if (!n.length) return "";
  const list = n.length === 1 ? `step ${n[0]}` : `steps ${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
  return `Runs at ${list} of ${PIPELINE_RING.length}.`;
}

const LEVEL_ARCS = [
  { from: 0.03, to: 0.3, colour: "rgb(var(--hl-cyan))" },
  { from: 0.36, to: 0.63, colour: "rgb(var(--hl-magenta))" },
  { from: 0.69, to: 0.96, colour: "rgb(var(--hl-violet))" },
];
const LEVEL_CHORDS = [
  { from: 0.15, to: 0.55, colour: "rgb(var(--hl-cyan))" },
  { from: 0.5, to: 0.86, colour: "rgb(var(--hl-magenta))" },
  { from: 0.8, to: 0.3, colour: "rgb(var(--hl-violet))" },
];

/** A learning path's level: one, two or three arcs and chords. */
export function LevelGlyph({ level, className }: { level: 1 | 2 | 3; className?: string }) {
  return (
    <RingGlyph
      className={className}
      track={LEVEL_ARCS.slice(level)}
      arcs={LEVEL_ARCS.slice(0, level)}
      chords={LEVEL_CHORDS.slice(0, level)}
    />
  );
}

/** Step `step` of `of`: the ring fills clockwise, with the number inside. */
export function ProgressGlyph({ step, of, className }: { step: number; of: number; className?: string }) {
  const done = step / of;
  return (
    <RingGlyph
      className={className}
      track={done < 1 ? [{ from: done + 0.02, to: 0.98 }] : []}
      arcs={[{ from: 0.02, to: Math.max(0.04, done - 0.02), colour: "rgb(var(--brass-600))" }]}
      label={String(step)}
    />
  );
}

/** A single arc of the ring, for inline lists. */
export function ArcMark({ colour, className }: { colour: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("shrink-0", className)} fill="none" aria-hidden="true" focusable="false">
      <path d="M3.2 11.6 A6.4 6.4 0 0 1 12.6 4.2" strokeWidth="2.6" strokeLinecap="round" style={{ stroke: colour }} />
      <circle cx="8" cy="8" r="1.6" style={{ fill: colour }} />
    </svg>
  );
}
