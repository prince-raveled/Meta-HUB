"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  Terminal,
  FileOutput,
  FileInput,
  Lightbulb,
  Server,
  Layers,
  Target,
  CheckCircle2,
  CircleAlert,
  Clock,
  Sliders,
} from "lucide-react";
import type { WorkflowStep } from "@/types";
import { CodeBlockList } from "@/components/CodeBlock";
import { FileTree } from "@/components/FileTree";
import { ParameterTable } from "@/components/ParameterTable";
import { CitationList } from "@/components/Citation";
import { cn } from "@/lib/utils";

function StepSection({
  icon,
  label,
  accent,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  accent: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        {icon}
        <span
          className={cn(
            "text-xs font-semibold uppercase tracking-wider",
            accent
          )}
        >
          {label}
        </span>
      </div>
      {children}
    </section>
  );
}

interface WorkflowExplorerProps {
  steps: WorkflowStep[];
  variant?: "compact" | "full";
}

export function WorkflowExplorer({ steps, variant = "compact" }: WorkflowExplorerProps) {
  const [activeStep, setActiveStep] = useState<string | null>(steps[0]?.id ?? null);

  // Deep links: /workflow#host-removal opens that step directly, so a specific
  // stage can be cited or shared. Read on mount and follow later hash changes.
  useEffect(() => {
    const syncFromHash = () => {
      const id = window.location.hash.slice(1);
      if (id && steps.some((s) => s.id === id)) setActiveStep(id);
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [steps]);

  const selectStep = useCallback((id: string) => {
    setActiveStep(id);
    // replaceState keeps the back button meaning "previous page", not
    // "previous pipeline step".
    window.history.replaceState(null, "", `#${id}`);
  }, []);

  const active = steps.find((s) => s.id === activeStep);

  return (
    <div className="flex flex-col xl:flex-row gap-8">
      <div className="xl:w-[340px] shrink-0">
        <div className="flex flex-col gap-1">
          {steps.map((step, index) => (
            <div key={step.id} className="flex flex-col">
              <motion.button
                type="button"
                onClick={() => selectStep(step.id)}
                className={cn(
                  "w-full glass rounded-xl px-4 py-3 text-left transition-colors duration-200",
                  "hover:border-brand/50",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  activeStep === step.id
                    ? "border-brand/50 bg-primary/10"
                    : "border-border"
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

      {/* min-w-0: a flex item won't shrink below its widest child by default,
          so long command lines pushed this panel ~100px past the viewport. */}
      <div className="flex-1 min-w-0 min-h-[400px]">
        {/* No exit animation: `mode="wait"` inserted a 250 ms blank gap on every
            step change, and wedged entirely if the tab was hidden mid-exit
            (requestAnimationFrame is paused there, so exit never completes).
            Reference content should switch immediately. */}
        <div>
          {active ? (
            <motion.div
              key={active.id}
              id={`step-detail-${active.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="glass rounded-2xl p-6 sm:p-8 border border-border-strong"
            >
              <div className="flex flex-wrap items-center gap-2 mb-4">
                <span className="px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-primary/15 text-primary border border-primary/25">
                  {active.stage}
                </span>
                {active.environment && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium bg-wash-sky text-ink-700 border border-border-strong">
                    <Server className="w-3 h-3" />
                    {active.environment}
                  </span>
                )}
                {active.tool && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium bg-surface text-muted-foreground border border-border">
                    <Layers className="w-3 h-3" />
                    {active.tool}
                  </span>
                )}
                {active.runtime && (
                  <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-medium bg-surface text-muted-foreground border border-border">
                    <Clock className="w-3 h-3" />
                    {active.runtime}
                  </span>
                )}
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-gradient mb-3">
                {active.name}
              </h3>
              <p className="text-foreground/90 mb-6 leading-relaxed">
                {active.description}
              </p>

              {active.rationale && (
                <section className="mb-6 rounded-xl border-l-2 border-ink-300 bg-ink-600/[0.05] p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-brand-strong" />
                    <span className="text-xs font-semibold text-brand-strong uppercase tracking-wider">
                      Why this step exists
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {active.rationale}
                  </p>
                </section>
              )}

              {active.inputFiles && active.inputFiles.length > 0 && (
                <StepSection
                  icon={<FileInput className="w-4 h-4 text-ink-700" />}
                  label="Input files"
                  accent="text-ink-700"
                >
                  <ul className="space-y-1.5">
                    {active.inputFiles.map((f) => (
                      <li
                        key={f}
                        className="text-sm font-mono text-muted-foreground flex items-center gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-ink-600 shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </StepSection>
              )}

              {active.commands && active.commands.length > 0 && (
                <StepSection
                  icon={<Terminal className="w-4 h-4 text-primary" />}
                  label="Commands"
                  accent="text-primary"
                >
                  <CodeBlockList commands={active.commands} />
                </StepSection>
              )}

              {active.parameters && active.parameters.length > 0 && (
                <StepSection
                  icon={<Sliders className="w-4 h-4 text-ink-600" />}
                  label="Parameters"
                  accent="text-ink-700"
                >
                  <ParameterTable parameters={active.parameters} />
                </StepSection>
              )}

              {active.fileTree && active.fileTree.length > 0 && (
                <section className="mb-6">
                  <FileTree lines={active.fileTree} />
                </section>
              )}

              {active.outputs && active.outputs.length > 0 && (
                <StepSection
                  icon={<FileOutput className="w-4 h-4 text-ink-600" />}
                  label="Output files"
                  accent="text-ink-700"
                >
                  <ul className="space-y-1.5">
                    {active.outputs.map((output) => (
                      <li
                        key={output}
                        className="text-sm font-mono text-muted-foreground flex items-start gap-2"
                      >
                        <span className="w-1 h-1 rounded-full bg-ink-600 mt-2 shrink-0" />
                        {output}
                      </li>
                    ))}
                  </ul>
                </StepSection>
              )}

              {active.interpretOutput && (
                <section className="mb-6 rounded-xl border border-border-strong bg-wash-sky p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Lightbulb className="w-4 h-4 text-ink-700" />
                    <span className="text-xs font-semibold text-ink-700 uppercase tracking-wider">
                      How to interpret
                    </span>
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">
                    {active.interpretOutput}
                  </p>
                </section>
              )}

              {active.checkpoints && active.checkpoints.length > 0 && (
                <section className="mb-6 rounded-xl border border-border-strong bg-ink-600/[0.04] p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="w-4 h-4 text-ink-600" />
                    <span className="text-xs font-semibold text-ink-700 uppercase tracking-wider">
                      Before moving on
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {active.checkpoints.map((check) => (
                      <li
                        key={check}
                        className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2.5"
                      >
                        <span
                          className="mt-[7px] w-1.5 h-1.5 rounded-full bg-ink-400 shrink-0"
                          aria-hidden="true"
                        />
                        {check}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {active.caveats && active.caveats.length > 0 && (
                <section className="mb-6 rounded-xl border border-ink-300 bg-paper-200 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CircleAlert className="w-4 h-4 text-ink-600" />
                    <span className="text-xs font-semibold text-ink-700 uppercase tracking-wider">
                      Caveats &amp; known biases
                    </span>
                  </div>
                  <ul className="space-y-2.5">
                    {active.caveats.map((caveat) => (
                      <li
                        key={caveat}
                        className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2.5"
                      >
                        <span
                          className="mt-[7px] w-1.5 h-1.5 rounded-full bg-ink-400 shrink-0"
                          aria-hidden="true"
                        />
                        {caveat}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {active.notes && active.notes.length > 0 && (
                <section className="mb-6">
                  <span className="text-xs font-semibold text-subtle uppercase tracking-wider mb-2 block">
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

              {active.citations && active.citations.length > 0 && (
                <section className="pt-4 border-t border-border">
                  <span className="text-xs font-semibold text-subtle uppercase tracking-wider mb-2.5 block">
                    References
                  </span>
                  <CitationList ids={active.citations} />
                </section>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="placeholder"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass rounded-2xl p-8 border border-border flex items-center justify-center min-h-[400px]"
            >
              <p className="text-muted-foreground text-center">
                Select a pipeline step to view its rationale, commands,
                parameters, quality gates, and known biases.
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
