"use client";

import { motion } from "framer-motion";
import { Layers, ChevronRight } from "lucide-react";
import { pipelineOrder } from "@/data/site";
import { cn } from "@/lib/utils";

const colorMap = {
  cyan: "border-cyan-500/30 bg-cyan-500/10 text-cyan-300",
  magenta: "border-fuchsia-500/30 bg-fuchsia-500/10 text-fuchsia-300",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  teal: "border-teal-500/30 bg-teal-500/10 text-teal-300",
  purple: "border-purple-500/30 bg-purple-500/10 text-purple-300",
  rose: "border-rose-500/30 bg-rose-500/10 text-rose-300",
};

export function PipelineRoadmap() {
  return (
    <section
      className="py-20 sm:py-28 bg-black/30"
      aria-labelledby="roadmap-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-purple-500/15 text-purple-300 border border-purple-500/25 mb-4">
            <Layers className="w-3.5 h-3.5" />
            Full Metapipeline Order
          </div>
          <h2
            id="roadmap-heading"
            className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
          >
            The Complete Analysis Roadmap
          </h2>
          <p className="text-lg text-muted-foreground">
            Core QC and read-based profiling are covered in depth on this site.
            Optional stages extend to MAG reconstruction, AMR detection, strain
            profiling, and publication-ready visualization.
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-4">
          {pipelineOrder.map((phase, index) => (
            <motion.div
              key={phase.phase}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: index * 0.06 }}
              className="glass rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-white/20 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <span
                  className={cn(
                    "inline-flex self-start px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider border",
                    colorMap[phase.color]
                  )}
                >
                  {phase.phase}
                </span>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-2 flex-1">
                  {phase.steps.map((step, stepIndex) => (
                    <span key={step} className="flex items-center gap-2">
                      <span className="text-sm text-foreground/90">{step}</span>
                      {stepIndex < phase.steps.length - 1 && (
                        <ChevronRight
                          className="w-3.5 h-3.5 text-muted-foreground/50 hidden sm:block"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
