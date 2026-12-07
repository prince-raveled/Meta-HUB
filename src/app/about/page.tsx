import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/Callout";
import { siteConfig } from "@/data/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About & Scope",
  description:
    "What this resource is, how it was produced, what it deliberately does not cover, and how to report an error.",
};

/** Figure numerals stand in for icons: one accent each, in a fixed order. */
const NUMERAL_COLOURS = [
  "text-highlight-cyan",
  "text-highlight-magenta",
  "text-highlight-violet",
  "text-highlight-lime",
] as const;

const principles = [
  {
    title: "Every command was run",
    description:
      "The commands, file names, sizes, runtimes, and alignment rates on this site come from an executed pipeline on a real public dataset — not from documentation examples. Where a number is quoted, it was observed.",
  },
  {
    title: "Parameters carry their reasons",
    description:
      "A flag without a justification is a superstition. Every parameter is listed with why it is set that way, and flagged when changing it would change the biological result rather than just the runtime.",
  },
  {
    title: "Limitations are stated, not buried",
    description:
      "The worked example has n = 1 per group, uses protein-only functional profiling, and produces compositional data. Each of those constrains what may be concluded, and each is written down.",
  },
];

const inScope = [
  "Retrieval and verification of public shotgun data from ENA/NCBI",
  "Read QC, adapter trimming, and QC aggregation",
  "Human host depletion against GRCh38",
  "Marker-gene taxonomic profiling with MetaPhlAn 4",
  "Read-based functional profiling with HUMAnN 3",
  "Reproducibility practice: pinned versions, environment files, logged provenance",
];

const outOfScope = [
  "Wet-lab protocols — extraction, library prep, and sequencing chemistry",
  "Study design and power analysis beyond general guidance",
  "Assembly, binning, and MAG curation (surveyed, not taught, on the Research page)",
  "Clinical interpretation or any diagnostic use",
  "Long-read and metatranscriptomic workflows",
];

export default function AboutPage() {
  return (
    <div className="page-atmo pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto mb-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eyebrow mb-3">
            About this resource
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            Scope, method, and{" "}
            <span className="text-gradient">what it is not</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            {siteConfig.name} documents one shotgun metagenomics pipeline in
            full: the commands, the reasoning behind each parameter, the
            thresholds that gate each stage, and the analyses the resulting data
            can and cannot support.
          </p>
        </div>

        <div className="max-w-3xl mx-auto mb-14">
          <Callout variant="warning" title="Read this before relying on anything here">
            <p>
              This is a practitioner&apos;s worked record, not official
              documentation and not a peer-reviewed protocol. Tools change,
              flags are deprecated, and database releases shift results. For
              installation problems, current flags, and version-specific
              behaviour, the upstream repository is authoritative and this site
              is not.
            </p>
          </Callout>
        </div>

        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-3 mb-16">
          {principles.map((principle, index) => (
            <div
              key={principle.title}
              className="glass rounded-2xl p-6 border border-border"
            >
              <p
                className={`font-display text-4xl leading-none mb-4 tabular-nums ${NUMERAL_COLOURS[index % NUMERAL_COLOURS.length]}`}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="text-base font-semibold text-foreground mb-2">
                {principle.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {principle.description}
              </p>
            </div>
          ))}
        </div>

        <div className="max-w-4xl mx-auto grid gap-6 md:grid-cols-2 mb-16">
          <div className="rounded-2xl border border-border-strong bg-ink-600/[0.04] p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-ink-700 mb-4">
              In scope
            </h2>
            <ul className="space-y-2.5">
              {inScope.map((item) => (
                <li
                  key={item}
                  className="text-sm text-foreground/90 leading-relaxed flex items-start gap-2.5"
                >
                  <span
                    className="mt-[7px] w-1.5 h-1.5 rounded-full bg-ink-400 shrink-0"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
              Deliberately out of scope
            </h2>
            <ul className="space-y-2.5">
              {outOfScope.map((item) => (
                <li
                  key={item}
                  className="text-sm text-muted-foreground leading-relaxed flex items-start gap-2.5"
                >
                  <span
                    className="mt-[7px] w-1.5 h-1.5 rounded-full bg-ink-400 shrink-0"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="max-w-3xl mx-auto glass rounded-2xl p-8 border border-border">
          <h2 className="text-xl font-bold text-foreground mb-3">
            Corrections
          </h2>
          <p className="text-foreground/90 leading-relaxed mb-6 text-sm">
            If a command fails, a threshold looks wrong, or a claim is not
            supported by the citation attached to it, that is worth reporting.
            Include the tool version and database release you were running —
            without those, most metagenomics discrepancies cannot be
            reproduced.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="glow" asChild>
              <a href={`mailto:${siteConfig.contactEmail}`}>
                {siteConfig.contactLabel}
              </a>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/methods">
                Methods &amp; reproducibility
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
