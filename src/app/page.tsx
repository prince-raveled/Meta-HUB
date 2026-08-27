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
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="metagenomics-heading"
            title="What metagenomics measures"
            subtitle="Sequencing all DNA in a sample gives community composition and metabolic potential without culturing anything."
          />
          <MetagenomicsDiagram steps={metagenomicsOverviewSteps} />
          <p className="mt-12 text-center text-foreground/90 max-w-3xl mx-auto leading-relaxed">
            Amplicon sequencing targets a single marker gene and answers who is
            present. Shotgun sequencing captures everything, so it also answers
            which genes are carried and what the community could metabolise.
            The worked example throughout this site is study{" "}
            <code className="text-brand-strong text-sm">{keyInsights.studyId}</code>
            , comparing run {keyInsights.healthyRun} against{" "}
            {keyInsights.diseaseRun}.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {keyInsights.stats.map((stat) => (
              <figure
                key={stat.label}
                className="glass rounded-xl p-5 border border-border flex flex-col"
              >
                <p className="text-2xl font-bold text-gradient-cyan mb-1">
                  {stat.value}
                </p>
                <p className="text-[11px] text-muted-foreground uppercase tracking-wider mb-3">
                  {stat.label}
                </p>
                <figcaption className="text-xs text-muted-foreground leading-relaxed mt-auto pt-3 border-t border-border">
                  {stat.reading}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <PipelineRoadmap />

      <section
        className="py-20 sm:py-28 bg-wash-mint"
        aria-labelledby="requirements-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="requirements-heading"
            title="What the hardware has to support"
            subtitle="Databases dominate the storage budget: CHOCOPhlAn is ~33 GB before HUMAnN's ChocoPhlAn and UniRef50 are added."
          />
          <SystemRequirements tiers={systemRequirements} />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 relative"
        aria-labelledby="workflow-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="workflow-heading"
            title="The pipeline, step by step"
            subtitle="ENA retrieval through host depletion and profiling. Each step opens with its rationale, exact commands, parameter justifications, quality gates, and known biases."
          />
          <div className="mb-8 max-w-4xl mx-auto">
            <CodeBlock code={pipelineSummary} />
          </div>
          <WorkflowExplorer steps={fullPipelineSteps} variant="full" />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 bg-surface"
        aria-labelledby="paths-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="paths-heading"
            title="Where to start"
            subtitle="Three entry points, depending on whether the unfamiliar part is the shell, the QC, or the profiling."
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
            title="Tools, with their trade-offs"
            subtitle="Each page carries pinned versions, parameter rationale, known biases, primary citations, and the alternatives worth considering instead."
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
