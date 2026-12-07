import Link from "next/link";
import { ChevronRight, ArrowRight } from "lucide-react";
import { learnSections } from "@/data/content";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Learn",
  description:
    "Background reading for shotgun metagenomics: what the data is, where it comes from, how the file formats work, and what each pipeline stage is doing.",
};

export default function LearnPage() {
  return (
    <div className="page-atmo pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eyebrow mb-3">
            Background
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            Concepts behind the{" "}
            <span className="text-gradient">commands</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            The pipeline pages give you the commands. These give you the reason
            they take the shape they do — what shotgun data actually is, how the
            archives are organised, what the file formats encode, and what each
            processing stage changes about the reads.
          </p>
        </div>

        <div className="max-w-4xl mx-auto grid gap-3">
          {learnSections.map((section, index) => (
            <Link
              key={section.id}
              href={`/learn/${section.slug}`}
              className="group glass rounded-2xl p-5 border border-border hover:border-brand/50 transition-colors duration-200 flex items-center gap-4"
            >
              <span
                className="w-12 shrink-0 text-center font-display text-[1.9rem] leading-none tabular-nums text-brass-700 transition-colors group-hover:text-eyebrow"
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                  {section.title}
                </h2>
                <p className="text-muted-foreground text-sm mt-0.5">
                  {section.description}
                </p>
              </div>
              <ChevronRight className="w-5 h-5 text-subtle group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0" />
            </Link>
          ))}
        </div>

        <div className="max-w-4xl mx-auto mt-10 rounded-2xl border border-border bg-surface p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-foreground mb-1">
              Already comfortable with the concepts?
            </h2>
            <p className="text-sm text-muted-foreground">
              Go straight to the executable pipeline, or to the versions and
              thresholds that make it reproducible.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/workflow"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-brand-strong transition-colors whitespace-nowrap"
            >
              Workflow
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/methods"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-brand-strong transition-colors whitespace-nowrap"
            >
              Methods
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
