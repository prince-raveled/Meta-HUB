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
import { PipelineMetroMap } from "@/components/PipelineMetroMap";
import { SectionHeading } from "@/components/SectionHeading";
import {
  systemRequirements,
  metagenomicsOverviewSteps,
  learningPaths,
  tools,
  keyInsights,
} from "@/data/content";
import { fullPipelineSteps, pipelineStations, pipelineSummary } from "@/data/pipeline";

/** One accent per headline figure, in a fixed order. */
const STAT_ACCENTS = [
  { text: "text-highlight-cyan", border: "border-t-highlight-cyan" },
  { text: "text-highlight-magenta", border: "border-t-highlight-magenta" },
  { text: "text-highlight-violet", border: "border-t-highlight-violet" },
  { text: "text-highlight-lime", border: "border-t-highlight-lime" },
] as const;

function SectionHeader({
  title,
  subtitle,
  id,
  index,
}: {
  title: string;
  subtitle: string;
  id: string;
  index: string;
}) {
  return (
    <SectionHeading id={id} index={index} title={title}>
      {subtitle}
    </SectionHeading>
  );
}

export default function HomePage() {
  return (
    <>
      <HeroSection />

      <SupportBanner />

      <VisualShowcase index="01" />

      <SequencingComparison index="02" />

      <section
        className="py-20 sm:py-28 relative atmo-3"
        aria-labelledby="metagenomics-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="metagenomics-heading"
            index="03"
            title="What metagenomics measures"
            subtitle="Sequencing all DNA in a sample gives community composition and metabolic potential without culturing anything."
          />
          <MetagenomicsDiagram steps={metagenomicsOverviewSteps} />
          <p className="mt-12 text-foreground/90 max-w-3xl leading-relaxed">
            Amplicon sequencing targets a single marker gene and answers who is
            present. Shotgun sequencing captures everything, so it also answers
            which genes are carried and what the community could metabolise.
            The worked example throughout this site is study{" "}
            <code className="text-brand-strong text-sm">{keyInsights.studyId}</code>
            , comparing run {keyInsights.healthyRun} against{" "}
            {keyInsights.diseaseRun}.
          </p>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
            {keyInsights.stats.map((stat, index) => (
              <figure
                key={stat.label}
                className={`glass rounded-xl p-5 border border-border border-t-2 flex flex-col ${STAT_ACCENTS[index % STAT_ACCENTS.length].border}`}
              >
                <p className={`text-2xl font-bold mb-1 ${STAT_ACCENTS[index % STAT_ACCENTS.length].text}`}>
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

      <PipelineRoadmap index="04" />

      <section
        className="py-20 sm:py-28 bg-wash-mint atmo-1"
        aria-labelledby="requirements-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="requirements-heading"
            index="05"
            title="What the hardware has to support"
            subtitle="Databases dominate the storage budget: CHOCOPhlAn is ~33 GB before HUMAnN's ChocoPhlAn and UniRef50 are added."
          />
          <SystemRequirements tiers={systemRequirements} />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 relative atmo-3"
        aria-labelledby="workflow-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
          <SectionHeader
            id="workflow-heading"
            index="06"
            title="The pipeline, step by step"
            subtitle="ENA retrieval through host depletion and profiling. Each step opens with its rationale, exact commands, parameter justifications, quality gates, and known biases."
          />
          <div className="mb-12 max-w-6xl">
            <PipelineMetroMap steps={pipelineStations} summary={pipelineSummary} />
          </div>
          <WorkflowExplorer steps={fullPipelineSteps} variant="full" />
        </div>
      </section>

      <section
        className="py-20 sm:py-28 bg-surface atmo-2"
        aria-labelledby="paths-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="paths-heading"
            index="07"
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
        className="py-20 sm:py-28 atmo-1"
        aria-labelledby="tools-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeader
            id="tools-heading"
            index="08"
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

      <HumannModeComparison index="09" />

      <ReferencesSection index="10" />
    </>
  );
}
