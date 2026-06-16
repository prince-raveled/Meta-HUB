import { WorkflowExplorer } from "@/components/WorkflowExplorer";
import { CodeBlock } from "@/components/CodeBlock";
import { FileTree } from "@/components/FileTree";
import { fullPipelineSteps, pipelineSummary } from "@/data/pipeline";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workflow",
  description:
    "Production shotgun metagenomics pipeline: FastQC, fastp, GRCh38 host removal, MultiQC, MetaPhlAn, HUMAnN.",
};

const envSetup = [
  "qc-env     → fastqc, fastp, multiqc",
  "hostrm-env → bowtie2, samtools, bwa, pigz",
  "metaphlan-env → metaphlan, bowtie2",
  "humann-env → humann, diamond, bowtie2, samtools",
];

export default function WorkflowPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-16">
          <nav className="text-xs text-muted-foreground mb-4" aria-label="Breadcrumb">
            Main / Pipeline Explorer
          </nav>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4 uppercase tracking-tight">
            Pipeline <span className="text-gradient">Explorer</span>
          </h1>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Interactive guide to the production metagenomics workflow documented in
            the OrderMetapipeline materials — including conda environments, per-sample
            loops, GRCh38 host removal, and exact output file names.
          </p>
        </div>

        <div className="mb-10">
          <CodeBlock code={pipelineSummary} />
        </div>

        <WorkflowExplorer steps={fullPipelineSteps} variant="full" />

        <div className="max-w-4xl mx-auto mt-16 grid gap-6 md:grid-cols-2">
          <div className="glass rounded-2xl p-6 border border-white/[0.08]">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Conda / Micromamba Environments
            </h2>
            <FileTree lines={envSetup} title="Environments" />
          </div>
          <div className="glass rounded-2xl p-6 border border-white/[0.08]">
            <h2 className="text-lg font-semibold text-foreground mb-3">
              Key Concept
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Trimming (fastp) removes low-quality bases and adapters — it is not
              the same as host contamination removal. For functional profiling with
              HUMAnN, assembly, or binning, remove human reads with Bowtie2 against
              GRCh38. MetaPhlAn uses microbial marker genes only, but host removal
              still reduces compute and improves downstream analysis.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
