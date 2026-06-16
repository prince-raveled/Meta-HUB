"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import type { LearningPath } from "@/types";
import { cn } from "@/lib/utils";

const accentStyles = {
  coral: {
    border: "border-primary/20 hover:border-primary/40",
    glow: "group-hover:shadow-primary/10",
    dot: "bg-primary",
    title: "text-primary",
  },
  amber: {
    border: "border-accent/20 hover:border-accent/40",
    glow: "group-hover:shadow-accent/10",
    dot: "bg-accent",
    title: "text-accent",
  },
  rose: {
    border: "border-rose-glow/20 hover:border-rose-glow/40",
    glow: "group-hover:shadow-rose-glow/10",
    dot: "bg-rose-glow",
    title: "text-rose-glow",
  },
};

interface LearningPathCardProps {
  path: LearningPath;
  index?: number;
}

export function LearningPathCard({ path, index = 0 }: LearningPathCardProps) {
  const styles = accentStyles[path.accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={cn(
        "group glass rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02] shadow-lg",
        styles.border,
        styles.glow
      )}
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-white/5 border border-white/10">
          <BookOpen className={cn("w-5 h-5", styles.title)} />
        </div>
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
    </motion.div>
  );
}
