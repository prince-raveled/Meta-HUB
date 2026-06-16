"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Wrench } from "lucide-react";
import type { Tool } from "@/types";
import { cn } from "@/lib/utils";

const categoryColors = {
  qc: "text-primary bg-primary/10 border-primary/20",
  profiling: "text-accent bg-accent/10 border-accent/20",
  reporting: "text-[#e8a87c] bg-[#e8a87c]/10 border-[#e8a87c]/20",
  "host-removal": "text-rose-glow bg-rose-glow/10 border-rose-glow/20",
};

interface ToolCardProps {
  tool: Tool;
  index?: number;
}

export function ToolCard({ tool, index = 0 }: ToolCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      className="group glass rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] hover:border-primary/30 border border-white/10 shadow-lg hover:shadow-primary/10"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="p-2 rounded-lg bg-white/5 border border-white/10 group-hover:border-primary/30 transition-colors">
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
        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-cyan-300 transition-colors group/link"
      >
        Learn More
        <ArrowRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
      </Link>
    </motion.article>
  );
}
