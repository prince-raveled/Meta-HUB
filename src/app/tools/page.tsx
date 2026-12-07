import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { PipelineGlyph, pipelinePosition } from "@/components/RingGlyph";
import { TOOL_STEPS } from "@/data/metroLayout";
import { tools } from "@/data/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "FastQC, fastp, Bowtie2/GRCh38, MultiQC, MetaPhlAn 4, and HUMAnN 3 — installation, parameter rationale, output interpretation, known biases, and alternatives.",
};

const CATEGORY_LABEL: Record<string, string> = {
  qc: "Quality control",
  "host-removal": "Host depletion",
  profiling: "Profiling",
  reporting: "Reporting",
};

export default function ToolsPage() {
  return (
    <div className="page-atmo pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eyebrow mb-3">
            Tool reference
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            Tools and their{" "}
            <span className="text-gradient">trade-offs</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            Each page carries the pinned version, installation, working
            commands, every parameter with the reason it is set, how to read the
            output, the biases the tool introduces, and the alternatives worth
            considering instead.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-3">
          {tools.map((tool) => (
            <Link
              key={tool.id}
              href={`/tools/${tool.id}`}
              className="group glass rounded-2xl p-5 border border-border hover:border-brand/50 transition-colors duration-200 flex items-center gap-4"
            >
              <PipelineGlyph stepIds={TOOL_STEPS[tool.id] ?? []} className="h-12 w-12" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-baseline gap-2">
                  <h2 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {tool.name}
                  </h2>
                  {tool.version && (
                    <span className="text-[11px] font-mono text-subtle">
                      v{tool.version}
                    </span>
                  )}
                  <span className="text-[10px] uppercase tracking-wider text-subtle">
                    · {CATEGORY_LABEL[tool.category] ?? tool.category}
                  </span>
                </div>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {tool.shortDescription}
                </p>
                <p className="sr-only">{pipelinePosition(TOOL_STEPS[tool.id] ?? [])}</p>
              </div>
              <ChevronRight className="w-5 h-5 text-subtle group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>

        <div className="max-w-4xl mx-auto mt-10 rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-base font-semibold text-foreground mb-2">
            Upstream documentation is authoritative
          </h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            These pages record how each tool was used here, at the version
            listed. Flags get deprecated and defaults change between releases —
            for installation problems and current behaviour, the project&apos;s
            own repository is the source of truth, and every page links to it.
          </p>
        </div>
      </div>
    </div>
  );
}
