"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Terminal,
  FileOutput,
  FileInput,
  Lightbulb,
  Server,
  Layers,
} from "lucide-react";
import type { WorkflowStep } from "@/types";
import { CodeBlockList } from "@/components/CodeBlock";
import { FileTree } from "@/components/FileTree";
import { cn } from "@/lib/utils";

interface WorkflowExplorerProps {
  steps: WorkflowStep[];
  variant?: "compact" | "full";
}

export function WorkflowExplorer({ steps, variant = "compact" }: WorkflowExplorerProps) {
  const [activeStep, setActiveStep] = useState<string | null>(steps[0]?.id ?? null);

  const active = steps.find((s) => s.id === activeStep);

  return (
    <div className="flex flex-col xl:flex-row gap-8">
      <div className="xl:w-[340px] shrink-0">
        <div className="flex flex-col gap-1">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-col">
              <motion.button
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={cn(
                  "w-full glass rounded-xl px-4 py-3 text-left transition-all duration-300",
                  "hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  activeStep === step.id
                    ? "border-primary/40 shadow-lg shadow-primary/15 bg-primary/10"
                    : "border-white/[0.08]"
                )}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                aria-expanded={activeStep === step.id}
                aria-controls={`step-detail-${step.id}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-foreground text-sm">{step.name}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground shrink-0">
                    {step.stage}
                  </span>
                </div>
                {variant === "full" && (
                  <span className="block text-xs text-muted-foreground mt-0.5 line-clamp-1">
                    {step.shortDescription}
                  </span>
                )}
              </motion.button>
              {index < steps.length - 1 && (
                <div className="flex justify-center py-0.5">
                  <div className="w-px h-3 bg-gradient-to-b from-primary/40 to-accent/30" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex-1 min-h-[400px]">
        <AnimatePresence mode="wait">
          {active ? (
            <motion.div
              key={active.id}
              id={`step-detail-${active.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="glass rounded-2xl p-6 sm:p-8 border border-primary/20 shadow-xl shadow-black/30"
            >
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25">
                  {active.stage}
                </span>
                {active.environment && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium bg-accent/10 text-accent border border-accent/20">
                    <Server className="w-3 h-3" />
                    {active.environment}
                  </span>
                )}
                {active.tool && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium bg-white/5 text-muted-foreground border border-white/10">
                    <Layers className="w-3 h-3" />
                    {active.tool}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-gradient mb-3">
                {active.name}
              </h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">{active.description}</p>

              {active.inputFiles && active.inputFiles.length > 0 && (
                <section className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FileInput className="w-4 h-4 text-accent" />
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                      Input files
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {active.inputFiles.map((f) => (
                      <li
                        key={f}
                        className="text-sm font-mono text-[#c9b8a8] flex items-center gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-accent shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {active.commands && active.commands.length > 0 && (
                <section className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <Terminal className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                      Commands
                    </span>
                  </div>
                  <CodeBlockList commands={active.commands} />
                </section>
              )}

              {active.fileTree && active.fileTree.length > 0 && (
                <section className="mb-6">
                  <FileTree lines={active.fileTree} />
                </section>
              )}

              {active.outputs && active.outputs.length > 0 && (
                <section className="mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <FileOutput className="w-4 h-4 text-[#e8a87c]" />
                    <span className="text-xs font-semibold text-[#e8a87c] uppercase tracking-wider">
                      Output files
                    </span>
                  </div>
                  <ul className="space-y-1.5">
                    {active.outputs.map((output) => (
                      <li
                        key={output}
                        className="text-sm font-mono text-muted-foreground flex items-start gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-[#e8a87c] mt-2 shrink-0" />
                        {output}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {active.interpretOutput && (
                <section className="mb-6 rounded-xl border border-accent/20 bg-accent/5 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="w-4 h-4 text-accent" />
                    <span className="text-xs font-semibold text-accent uppercase tracking-wider">
                      How to interpret
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {active.interpretOutput}
                  </p>
                </section>
              )}

              {active.notes && active.notes.length > 0 && (
                <section>
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
                    Notes
                  </span>
                  <ul className="space-y-2">
                    {active.notes.map((note) => (
                      <li
                        key={note}
                        className="text-sm text-muted-foreground flex items-start gap-2"
                      >
                        <span className="text-primary mt-1">•</span>
                        {note}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-2xl p-8 border border-white/[0.08] flex items-center justify-center min-h-[400px]"
            >
              <p className="text-muted-foreground text-center">
                Select a pipeline step to view commands, file names, and interpretation
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
