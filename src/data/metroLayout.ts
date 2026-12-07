/**
 * Where each pipeline step sits on the subway map (components/PipelineMetroMap).
 *
 * Which line a station belongs to comes from the step's own `stage` in
 * data/pipeline.ts; this file only places stations and gives each a short
 * label. assertMetroLayout() fails the build if a step is added or renamed
 * without a place here.
 *
 * Coordinates are in a 1000 × 230 viewBox. Reads run along the middle row
 * (the trunk); the QC line runs parallel above it and is linked to the trunk
 * at each point where quality is checked.
 */

export type MetroLine = "set" | "qc" | "pre" | "pro" | "int";

export const METRO_VIEWBOX = { width: 1000, height: 230 } as const;

const QC_Y = 64;
const TRUNK_Y = 168;

export const STAGE_LINE: Record<string, MetroLine> = {
  Setup: "set",
  "Quality Control": "qc",
  Preprocessing: "pre",
  "Taxonomic Profiling": "pro",
  "Functional Profiling": "pro",
  Interpretation: "int",
};

export const LINE_COLOR: Record<MetroLine, string> = {
  set: "var(--line-set)",
  qc: "var(--line-qc)",
  pre: "var(--line-pre)",
  pro: "var(--line-pro)",
  int: "var(--line-int)",
};

/** Legend order: the four analysis lines, then the setup branch. */
export const LINE_LEGEND: { line: MetroLine; label: string }[] = [
  { line: "qc", label: "Quality control" },
  { line: "pre", label: "Preprocessing" },
  { line: "pro", label: "Profiling" },
  { line: "int", label: "Interpretation" },
  { line: "set", label: "Setup" },
];

export interface StationPlacement {
  x: number;
  y: number;
  label: "above" | "below" | "right";
  /** One or two short lines; the full name is still read to screen readers. */
  short: readonly [string] | readonly [string, string];
  /**
   * The line arriving at this station on the vertical strip map used on
   * small screens. QC stations sit beside the trunk there, so the trunk
   * keeps the colour of the read path it is on.
   */
  stripIn?: MetroLine;
}

export const STATIONS: Record<string, StationPlacement> = {
  "micromamba-setup": { x: 40, y: QC_Y, label: "right", short: ["micromamba setup"] },
  "data-acquisition": { x: 74.7, y: 98.7, label: "right", short: ["Data acquisition"], stripIn: "set" },
  "directory-setup": { x: 109.3, y: 133.3, label: "right", short: ["Directory structure"], stripIn: "set" },
  "fastqc-raw": { x: 270, y: QC_Y, label: "above", short: ["FastQC", "raw"], stripIn: "pre" },
  fastp: { x: 350, y: TRUNK_Y, label: "below", short: ["fastp"], stripIn: "pre" },
  "fastqc-trimmed": { x: 440, y: QC_Y, label: "above", short: ["FastQC", "trimmed"], stripIn: "pre" },
  "host-removal": { x: 530, y: TRUNK_Y, label: "below", short: ["Host removal"], stripIn: "pre" },
  "fastqc-nohost": { x: 620, y: QC_Y, label: "above", short: ["FastQC", "host-removed"], stripIn: "pre" },
  multiqc: { x: 715, y: QC_Y, label: "above", short: ["MultiQC", "report"], stripIn: "pre" },
  metaphlan: { x: 770, y: TRUNK_Y, label: "below", short: ["MetaPhlAn 4"], stripIn: "pro" },
  humann: { x: 870, y: TRUNK_Y, label: "below", short: ["HUMAnN 3"], stripIn: "pro" },
  insights: { x: 960, y: TRUNK_Y, label: "below", short: ["Insights"], stripIn: "int" },
};

/** Where the raw reads enter: the end of the setup branch, start of the trunk. */
export const METRO_DEPOT = { x: 144, y: TRUNK_Y };

export interface MetroTrack {
  line: MetroLine;
  d: string;
  style: "main" | "branch" | "transfer";
}

/** Drawn in order: transfers first, so the main lines sit on top of them. */
export const METRO_TRACKS: MetroTrack[] = [
  { line: "qc", d: `M270 ${QC_Y} V${TRUNK_Y}`, style: "transfer" },
  { line: "qc", d: `M440 ${QC_Y} V${TRUNK_Y}`, style: "transfer" },
  { line: "qc", d: `M620 ${QC_Y} V${TRUNK_Y}`, style: "transfer" },
  { line: "set", d: `M40 ${QC_Y} L${METRO_DEPOT.x} ${TRUNK_Y}`, style: "branch" },
  { line: "qc", d: `M270 ${QC_Y} H715`, style: "main" },
  { line: "pre", d: `M${METRO_DEPOT.x} ${TRUNK_Y} H620`, style: "main" },
  { line: "pro", d: `M620 ${TRUNK_Y} H870`, style: "main" },
  { line: "int", d: `M870 ${TRUNK_Y} H960`, style: "main" },
];

export function lineFor(stage: string): MetroLine {
  return STAGE_LINE[stage] ?? "set";
}

/**
 * The twelve steps in pipeline order with their lines, for the ring glyphs
 * (components/RingGlyph). Client components use this instead of importing
 * data/pipeline.ts, which would ship every command to the browser.
 */
export const PIPELINE_RING: readonly { id: string; line: MetroLine }[] = [
  { id: "micromamba-setup", line: "set" },
  { id: "data-acquisition", line: "set" },
  { id: "directory-setup", line: "set" },
  { id: "fastqc-raw", line: "qc" },
  { id: "fastp", line: "pre" },
  { id: "fastqc-trimmed", line: "qc" },
  { id: "host-removal", line: "pre" },
  { id: "fastqc-nohost", line: "qc" },
  { id: "multiqc", line: "qc" },
  { id: "metaphlan", line: "pro" },
  { id: "humann", line: "pro" },
  { id: "insights", line: "int" },
];

/** Where each tool runs, as pipeline step ids. FastQC runs three times. */
export const TOOL_STEPS: Record<string, readonly string[]> = {
  fastqc: ["fastqc-raw", "fastqc-trimmed", "fastqc-nohost"],
  fastp: ["fastp"],
  bowtie2: ["host-removal"],
  multiqc: ["multiqc"],
  metaphlan: ["metaphlan"],
  humann: ["humann"],
};

/** Every step must have a station and a known stage, and vice versa. */
export function assertMetroLayout(steps: readonly { id: string; stage: string }[]) {
  const problems: string[] = [];
  for (const step of steps) {
    if (!STATIONS[step.id]) problems.push(`no station for step "${step.id}"`);
    if (!STAGE_LINE[step.stage]) problems.push(`no line for stage "${step.stage}"`);
  }
  const ids = new Set(steps.map((s) => s.id));
  for (const id of Object.keys(STATIONS)) {
    if (!ids.has(id)) problems.push(`station "${id}" matches no step`);
  }
  // The ring glyphs carry their own copy of the order and lines; keep it true.
  if (PIPELINE_RING.length !== steps.length) problems.push("PIPELINE_RING length differs from the steps");
  steps.forEach((step, i) => {
    const ring = PIPELINE_RING[i];
    if (!ring || ring.id !== step.id) problems.push(`PIPELINE_RING[${i}] should be "${step.id}"`);
    else if (ring.line !== lineFor(step.stage)) problems.push(`PIPELINE_RING line for "${step.id}" should be "${lineFor(step.stage)}"`);
  });
  for (const [tool, stepIds] of Object.entries(TOOL_STEPS)) {
    for (const id of stepIds) if (!ids.has(id)) problems.push(`TOOL_STEPS.${tool} names unknown step "${id}"`);
  }
  if (problems.length) {
    throw new Error(`Subway map out of date (src/data/metroLayout.ts): ${problems.join("; ")}`);
  }
}
