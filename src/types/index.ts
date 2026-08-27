export interface NavLink {
  href: string;
  label: string;
}

export interface SystemRequirementTier {
  id: string;
  title: string;
  cpu: string;
  ram: string;
  storage: string;
  accent: "coral" | "amber" | "rose";
  /** What this tier can realistically complete end to end. */
  feasibleFor?: string;
}

/**
 * A single command-line flag and the reason it is set the way it is.
 * The `rationale` field is the point — a researcher has to defend every
 * parameter to a reviewer.
 */
export interface Parameter {
  flag: string;
  value?: string;
  rationale: string;
  /** Set when changing this flag would change the biological result. */
  sensitive?: boolean;
}

export interface WorkflowStep {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  stage: string;
  environment?: string;
  tool?: string;
  commands?: string[];
  outputs?: string[];
  inputFiles?: string[];
  fileTree?: string[];
  notes?: string[];
  interpretOutput?: string;
  /** Why this step exists at all, in methodological terms. */
  rationale?: string;
  parameters?: Parameter[];
  /** Objective pass/fail checks before moving to the next step. */
  checkpoints?: string[];
  /** Known failure modes and biases introduced here. */
  caveats?: string[];
  /** Citation ids from `data/references`. */
  citations?: string[];
  /** Rough wall-clock cost, stated with the hardware it was measured on. */
  runtime?: string;
}

export interface LearningPath {
  id: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  topics: string[];
  accent: "coral" | "amber" | "rose";
  /** What you can do at the end of this path. */
  outcome?: string;
}

export interface Tool {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  whyUse: string;
  installation: string[];
  commands: string[];
  outputInterpretation: string;
  commonErrors: string[];
  references: { title: string; url: string }[];
  category: "qc" | "profiling" | "reporting" | "host-removal";
  version?: string;
  parameters?: Parameter[];
  caveats?: string[];
  /** Citation ids from `data/references`. */
  citations?: string[];
  /** Tools that solve the same problem, and when to prefer them. */
  alternatives?: { name: string; when: string }[];
}

export interface LearnSection {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string[];
  commands?: string[];
  fileTree?: string[];
  citations?: string[];
  keyPoints?: string[];
}

export interface MetagenomicsWorkflowStep {
  id: string;
  label: string;
  description: string;
}

export type ReferenceTopic =
  | "qc"
  | "host-removal"
  | "profiling"
  | "statistics"
  | "review"
  | "assembly"
  | "amr";

export interface Reference {
  /** Short slug used to cite inline, e.g. "metaphlan4". */
  id: string;
  /** BibTeX citation key. */
  key: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  pmid?: string;
  url: string;
  type: "article" | "software" | "preprint";
  topic: ReferenceTopic;
  note?: string;
}

/** One row of the pinned software/database manifest. */
export interface SoftwareVersion {
  name: string;
  version: string;
  channel: string;
  role: string;
  citation?: string;
}

export interface DatabaseVersion {
  name: string;
  release: string;
  size: string;
  role: string;
  note?: string;
}

export interface Limitation {
  id: string;
  title: string;
  body: string;
  mitigation: string;
  citations?: string[];
}

export interface QcCheckpoint {
  metric: string;
  target: string;
  investigateIf: string;
  source: string;
}
