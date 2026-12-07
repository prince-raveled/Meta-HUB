"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Tool } from "@/types";
import { useRevealRef, REVEAL_STAGGER } from "@/components/Reveal";
import { PipelineGlyph, pipelinePosition } from "@/components/RingGlyph";
import { TOOL_STEPS } from "@/data/metroLayout";

const CATEGORY_LABEL: Record<Tool["category"], string> = {
  qc: "Quality control",
  "host-removal": "Host depletion",
  profiling: "Profiling",
  reporting: "Reporting",
};

interface ToolCardProps {
  tool: Tool;
  index?: number;
}

/**
 * The glyph is the pipeline ring with this tool's steps lit — FastQC shows
 * three arcs because it runs three times — so the mark says something about
 * the tool instead of decorating it.
 */
export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  const ref = useRevealRef<HTMLElement>();
  const steps = TOOL_STEPS[tool.id] ?? [];
  return (
    <article
      ref={ref}
      style={{ "--d": `${index * REVEAL_STAGGER}ms` } as React.CSSProperties}
      className="reveal group glass rounded-2xl p-6 transition-[border-color,box-shadow] duration-200 hover:border-brand/50 border border-border shadow-card hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <PipelineGlyph stepIds={steps} className="h-14 w-14" />
        <span className="pt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
          {CATEGORY_LABEL[tool.category] ?? tool.category}
        </span>
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
        {tool.name}
      </h3>
      <p className="text-muted-foreground text-sm leading-relaxed mb-6">
        {tool.shortDescription}
      </p>
      <p className="sr-only">{pipelinePosition(steps)}</p>
      <Link
        href={`/tools/${tool.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-brand-strong transition-colors group/link"
      >
        Open {tool.name}
        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </article>
  );
}
