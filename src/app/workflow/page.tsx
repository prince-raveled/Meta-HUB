import Link from "next/link";
import { Link2 } from "lucide-react";
import { WorkflowExplorer } from "@/components/WorkflowExplorer";
import { CodeBlock } from "@/components/CodeBlock";
import { FileTree } from "@/components/FileTree";
import { Callout } from "@/components/Callout";
import { fullPipelineSteps, pipelineSummary } from "@/data/pipeline";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Workflow",
  description:
    "The shotgun metagenomics pipeline step by step: rationale, exact commands, parameter justification, quality gates, and known biases for each stage.",
};

const envSetup = [
  "qc-env        → fastqc, fastp, multiqc, seqkit",
  "hostrm-env    → bowtie2, samtools, pigz",
  "metaphlan-env → metaphlan, bowtie2",
  "humann-env    → humann, diamond, bowtie2",
];

export default function WorkflowPage() {
  return (
    <div className="pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-12">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-strong mb-3">
            Pipeline reference
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            The workflow, <span className="text-gradient">step by step</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            Twelve stages from archive retrieval to interpretation. Each opens
            with why the step exists, the exact commands, every parameter with
            its justification, the checks that must pass before continuing, and
            the biases the step introduces.
          </p>
        </div>

        <div className="mb-8 max-w-4xl">
          <CodeBlock
            code={pipelineSummary}
            language="pipeline"
            highlight={false}
            caption="Data flows left to right. Quality control is repeated at three points because each preceding transformation can degrade the reads."
          />
        </div>

        <div className="max-w-3xl mb-10">
          <Callout variant="tip" title="Every step has its own link">
            <p>
              Selecting a stage updates the address bar, so{" "}
              <code className="text-brand-strong text-[13px]">
                /workflow#host-removal
              </code>{" "}
              opens that step directly — useful when pointing a collaborator or
              a reviewer at one specific decision.
            </p>
          </Callout>
        </div>

        <WorkflowExplorer steps={fullPipelineSteps} variant="full" />

        <div className="max-w-4xl mx-auto mt-16 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="glass rounded-2xl p-6 border border-border min-w-0">
            <h2 className="text-lg font-semibold text-foreground mb-2">
              One environment per stage
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              Not fastidiousness: HUMAnN 3.9 and current MetaPhlAn pin
              incompatible Python versions, so a single shared environment
              cannot hold both.
            </p>
            <FileTree lines={envSetup} title="Environments" />
          </div>
          <div className="glass rounded-2xl p-6 border border-border min-w-0">
            <h2 className="text-lg font-semibold text-foreground mb-3">
              Trimming is not decontamination
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-4">
              fastp removes adapters and low-quality bases. It does nothing
              about host DNA. Human reads are removed separately, by alignment
              against GRCh38, and that step is required before functional
              profiling, assembly, or binning. MetaPhlAn tolerates host reads
              because it only consults microbial markers — but depletion still
              cuts compute and is often a condition of data deposition.
            </p>
            <Link
              href="/methods#qc-criteria"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-brand-strong transition-colors"
            >
              <Link2 className="w-3.5 h-3.5" />
              QC acceptance criteria
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
