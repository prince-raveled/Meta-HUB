import { HeroSection } from "@/components/HeroSection";
import { SupportBanner } from "@/components/SupportBanner";
import { VisualShowcase } from "@/components/VisualShowcase";
import { PipelineRoadmap } from "@/components/PipelineRoadmap";
import { SequencingComparison, HumannModeComparison } from "@/components/DataComparison";
import { ReferencesSection } from "@/components/ReferencesSection";
import { MetagenomicsDiagram } from "@/components/MetagenomicsDiagram";
import { SystemRequirements } from "@/components/SystemRequirements";
import { WorkflowExplorer } from "@/components/WorkflowExplorer";
import { LearningPathCard } from "@/components/LearningPathCard";
import { ToolCard } from "@/components/ToolCard";
import { CodeBlock } from "@/components/CodeBlock";
import {
  systemRequirements,
  metagenomicsOverviewSteps,
  learningPaths,
  tools,
  keyInsights,
} from "@/data/content";
import { fullPipelineSteps, pipelineSummary } from "@/data/pipeline";

function SectionHeader({
  title,
  subtitle,
  id,
}: {
  title: string;
  subtitle: string;
  id?: string;
}) {
  return (
    <div className="text-center mb-12 max-w-3xl mx-auto">
      <h2
        id={id}
        className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
      >
        {title}
      </h2>
      <p className="text-lg text-muted-foreground">{subtitle}</p>
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <SupportBanner />

      <VisualShowcase />

      <SequencingComparison />

      <section
        className="py-20 sm:py-28 relative"
        aria-labelledby="metagenomics-heading"
      >
        <div
          className="absolute inset-0 bg-glow-amber opacity-40 pointer-events-none"
          aria-hidden="true"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="metagenomics-heading"
            title="What is Metagenomics?"
            subtitle="Shotgun sequencing captures all DNA — revealing community composition and metabolic potential without culturing."
          />
          <MetagenomicsDiagram steps={metagenomicsOverviewSteps} />
          <p className="mt-12 text-center text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Amplicon sequencing (16S) targets one gene and is cheaper. Shotgun
            metagenomics sequences everything — answering who is present, which
            genes exist, and what metabolic functions the community can perform.
            This curriculum follows the production workflow on study{" "}
            <code className="text-cyan-300 text-sm">{keyInsights.studyId}</code>{" "}
            with healthy sample {keyInsights.healthyRun} and disease sample{" "}
            {keyInsights.diseaseRun}.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-5xl mx-auto">
            {keyInsights.stats.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-xl p-4 text-center border border-white/10"
              >
                <p className="text-2xl font-bold text-gradient-cyan mb-1">{stat.value}</p>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PipelineRoadmap />

      <section
        className="py-20 sm:py-28 bg-black/30"
        aria-labelledby="requirements-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="requirements-heading"
            title="System Requirements"
            subtitle="Account for databases: MetaPhlAn CHOCOPhlAn (~33 GB) and HUMAnN ChocoPhlAn + UniRef50."
          />
          <SystemRequirements tiers={systemRequirements} />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 relative"
        aria-labelledby="workflow-heading"
      >
        <div
          className="absolute inset-0 bg-glow-coral opacity-25 pointer-events-none"
          aria-hidden="true"
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="workflow-heading"
            title="Production Pipeline"
            subtitle="Full workflow from ENA download through host removal and profiling — click each step for Linux commands and output filenames."
          />
          <div className="mb-8 max-w-4xl mx-auto">
            <CodeBlock code={pipelineSummary} />
          </div>
          <WorkflowExplorer steps={fullPipelineSteps} variant="full" />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 bg-black/30"
        aria-labelledby="paths-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="paths-heading"
            title="Learning Paths"
            subtitle="From ENA downloads and directory setup through GRCh38 host removal to MetaPhlAn and HUMAnN."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {learningPaths.map((path, index) => (
              <LearningPathCard key={path.id} path={path} index={index} />
            ))}
          </div>
        </div>
      </section>

      <section
        className="py-20 sm:py-28"
        aria-labelledby="tools-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="tools-heading"
            title="Pipeline Tools"
            subtitle="FastQC, fastp, Bowtie2/GRCh38, MultiQC, MetaPhlAn 4, and HUMAnN 3 — with real commands from the metapipeline."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool, index) => (
              <ToolCard key={tool.id} tool={tool} index={index} />
            ))}
          </div>
        </div>
      </section>

      <HumannModeComparison />

      <ReferencesSection />
    </>
  );
}
