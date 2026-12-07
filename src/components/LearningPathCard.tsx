"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { LearningPath } from "@/types";
import { useRevealRef, REVEAL_STAGGER } from "@/components/Reveal";
import { LevelGlyph } from "@/components/RingGlyph";
import { cn } from "@/lib/utils";

const LEVEL: Record<LearningPath["level"], 1 | 2 | 3> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

const accentStyles = {
  coral: {
    border: "border-border-strong hover:border-brand/50",
    glow: "",
    dot: "bg-primary",
    title: "text-primary",
  },
  amber: {
    border: "border-border-strong hover:border-ink-300",
    glow: "",
    dot: "bg-ink-600",
    title: "text-ink-700",
  },
  rose: {
    border: "border-border-strong hover:border-ink-300",
    glow: "",
    dot: "bg-ink-600",
    title: "text-ink-700",
  },
};

interface LearningPathCardProps {
  path: LearningPath;
  index?: number;
}

export function LearningPathCard({ path, index = 0 }: LearningPathCardProps) {
  const ref = useRevealRef<HTMLDivElement>();
  const styles = accentStyles[path.accent];

  return (
    <div
      ref={ref}
      style={{ "--d": `${index * REVEAL_STAGGER}ms` } as React.CSSProperties}
      className={cn(
        "reveal group glass rounded-2xl p-6 transition-[border-color,box-shadow] duration-200 shadow-card hover:shadow-glow",
        styles.border,
        styles.glow
      )}
    >
      <div className="flex items-center gap-3 mb-4">
        <LevelGlyph level={LEVEL[path.level]} className="h-12 w-12" />
        <h3 className={cn("text-xl font-semibold", styles.title)}>{path.title}</h3>
      </div>
      <ul className="space-y-3 mb-6">
        {path.topics.map((topic) => (
          <li key={topic} className="flex items-center gap-3 text-muted-foreground">
            <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", styles.dot)} />
            {topic}
          </li>
        ))}
      </ul>
      <Link
        href="/learn"
        className="inline-flex items-center gap-2 text-sm text-foreground hover:text-primary transition-colors group/link"
      >
        View curriculum
        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </div>
  );
}
