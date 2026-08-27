"use client";

import Link from "next/link";
import { ArrowRight, Wrench } from "lucide-react";
import type { Tool } from "@/types";
import { useRevealRef, REVEAL_STAGGER } from "@/components/Reveal";
import { cn } from "@/lib/utils";

const categoryColors = {
  qc: "text-primary bg-primary/10 border-border-strong",
  profiling: "text-ink-700 bg-wash-sky border-border-strong",
  reporting: "text-ink-700 bg-paper-200 border-border-strong",
  "host-removal": "text-ink-700 bg-wash-mint border-border-strong",
};

interface ToolCardProps {
  tool: Tool;
  index?: number;
}

export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  const ref = useRevealRef<HTMLElement>();
  return (
    <article
      ref={ref}
      style={{ "--d": `${index * REVEAL_STAGGER}ms` } as React.CSSProperties}
      className="reveal group glass rounded-2xl p-6 transition-colors duration-200 hover:border-brand/50 border border-border shadow-card"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 rounded-lg bg-surface border border-border group-hover:border-brand/50 transition-colors">
          <Wrench className="w-5 h-5 text-primary" />
        </div>
        <span
          className={cn(
            "px-2 py-1 rounded-md text-xs font-medium border",
            categoryColors[tool.category]
          )}
        >
          {tool.category}
        </span>
      </div>
      <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
        {tool.name}
      </h3>
      <p className="text-muted-foreground text-sm leading-relaxed mb-6">
        {tool.shortDescription}
      </p>
      <Link
        href={`/tools/${tool.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-brand-strong transition-colors group/link"
      >
        Learn More
        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </article>
  );
}
