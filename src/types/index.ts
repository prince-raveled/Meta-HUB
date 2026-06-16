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
}

export interface LearningPath {
  id: string;
  title: string;
  level: "beginner" | "intermediate" | "advanced";
  topics: string[];
  accent: "coral" | "amber" | "rose";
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
}

export interface LearnSection {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string[];
  commands?: string[];
  fileTree?: string[];
}

export interface MetagenomicsWorkflowStep {
  id: string;
  label: string;
  description: string;
}
