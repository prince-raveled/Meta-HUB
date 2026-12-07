import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/Callout";
import { CitationList } from "@/components/Citation";
import { pipelineOrder, splitPhaseLabel } from "@/data/site";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Research Extensions",
  description:
    "Beyond read-based profiling: MAG reconstruction, AMR screening, strain-level profiling, annotation, and the compositional statistics that make results defensible.",
};

/** Figure numerals stand in for icons: one accent each, in a fixed order. */
const NUMERAL_COLOURS = [
  "text-highlight-cyan",
  "text-highlight-magenta",
  "text-highlight-violet",
  "text-highlight-lime",
] as const;

const researchTopics = [
  {
    title: "MAG reconstruction",
    description:
      "MEGAHIT assembly, read mapping for coverage, MetaBAT2 binning, then CheckM2 quality assessment. This is the route to genomes of organisms absent from every reference database, the blind spot marker-gene profiling cannot cover.",
    requires: "≥ 20 to 30 M non-host reads per sample; 64 GB+ RAM for assembly",
    citations: ["megahit", "metabat2", "checkm2", "mimag"],
  },
  {
    title: "AMR & virulence from reads",
    description:
      "CARD/RGI and VFDB screening of host-removed reads. A read-based hit establishes that a gene is present somewhere in the community. It does not establish which organism carries it, whether it sits on a mobile element, or whether it is expressed.",
    requires: "Host-removed reads; report as presence, never as attribution",
    citations: ["card", "vfdb"],
  },
  {
    title: "Strain-level profiling",
    description:
      "inStrain profiles population microdiversity from alignments against MAGs or reference genomes. It is SNP-aware and enforces coverage thresholds, which is why its strain calls survive review where marker-based inference does not.",
    requires: "≥ 5 to 10× coverage of the target genome",
    citations: ["instrain"],
  },
  {
    title: "Genome annotation",
    description:
      "Prokka for structural and functional annotation of recovered genomes; InterProScan for domain assignment. Annotate only bins that clear MIMAG completeness and contamination thresholds: annotating a contaminated bin propagates the contamination into your conclusions.",
    requires: "≥ 50% complete and < 10% contaminated for medium quality",
    citations: ["prokka", "mimag"],
  },
  {
    title: "Compositional statistics",
    description:
      "phyloseq for data handling, vegan for ordination and PERMANOVA, ALDEx2 and ANCOM-BC for differential abundance. The transform you choose matters considerably more than the plotting library you choose.",
    requires: "CLR transform, or a method built for compositions",
    citations: ["phyloseq", "aldex2", "ancombc", "nearing2022"],
  },
  {
    title: "Reproducible reporting",
    description:
      "Versioned environments, logged provenance, deposited accessions, and a methods section naming every database release. Reproducibility is a property of the record you keep, not of the code alone.",
    requires: "Pinned versions and archived QC reports for every stage",
    citations: ["bestpractice", "quince2017"],
  },
];

export default function ResearchPage() {
  const optionalPhases = pipelineOrder.filter((p) =>
    p.phase.startsWith("Optional")
  );

  return (
    <div className="page-atmo pt-24 pb-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eyebrow mb-3">
            Beyond the core pipeline
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            Research <span className="text-gradient">extensions</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            Read-based QC and profiling answer who is present and what the
            community could do. These extensions answer harder questions:
            which genomes are actually there, which strains, which resistance
            determinants. Each carries a substantially higher cost in
            sequencing depth, compute, and interpretive caution.
          </p>
        </div>

        <div className="max-w-3xl mb-14">
          <Callout variant="warning" title="Depth is the gate, not enthusiasm">
            <p>
              Every method below has a minimum depth below which it produces
              output that looks valid and means nothing. Assembly on a shallow
              library yields fragmented contigs and bins that fail
              contamination checks; strain profiling below ~5× coverage reports
              noise as microdiversity. Check the requirement before running the
              tool, not after.
            </p>
          </Callout>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
          {researchTopics.map((topic, index) => (
            <article
              key={topic.title}
              className="glass glass-hover rounded-2xl p-6 border border-border flex flex-col"
            >
              <p
                className={`font-display text-4xl leading-none mb-4 tabular-nums ${NUMERAL_COLOURS[index % NUMERAL_COLOURS.length]}`}
                aria-hidden="true"
              >
                {String(index + 1).padStart(2, "0")}
              </p>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                {topic.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                {topic.description}
              </p>
              <div className="mt-auto pt-4 border-t border-border space-y-3">
                <p className="text-xs text-muted-foreground">
                  <span className="text-[10px] uppercase tracking-wider text-ink-700 block mb-1">
                    Requires
                  </span>
                  {topic.requires}
                </p>
                <CitationList ids={topic.citations} />
              </div>
            </article>
          ))}
        </div>

        <div className="max-w-4xl mx-auto mb-16">
          <h2 className="font-display text-2xl font-medium text-ink-900 mb-3 text-center">
            Where these sit in the pipeline
          </h2>
          <p className="text-sm text-muted-foreground text-center mb-6 max-w-2xl mx-auto">
            All of these run downstream of host depletion. None of them replace
            the core QC and profiling stages.
          </p>
          <div className="border-t border-border-strong">
            {optionalPhases.map((phase) => (
              <div
                key={phase.phase}
                className="border-b border-border py-5 grid grid-cols-[1fr] sm:grid-cols-[14rem_1fr] gap-x-8 gap-y-2"
              >
                <h3 className="font-sans text-base font-semibold text-ink-900">
                  {splitPhaseLabel(phase.phase).name}
                </h3>
                <p className="text-sm text-ink-600">
                  {phase.steps.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="max-w-3xl mx-auto glass rounded-2xl p-8 border border-border">
          <h2 className="text-xl font-bold text-foreground mb-3">
            Before extending the pipeline
          </h2>
          <p className="text-foreground/90 mb-6 text-sm leading-relaxed">
            Get the core workflow producing QC reports and profiles you can
            defend first. An assembly built on reads you have not quality-gated
            inherits every problem in the library, and the failure surfaces
            several expensive hours later as bins that will not pass CheckM2.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="glow" asChild>
              <Link href="/workflow">
                Core pipeline
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/methods#limitations">Limitations</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
