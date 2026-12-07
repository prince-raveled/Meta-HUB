import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, Package, Database } from "lucide-react";
import { CodeBlock } from "@/components/CodeBlock";
import { Callout } from "@/components/Callout";
import { CopyButton } from "@/components/CopyButton";
import { CitationList, Bibliography } from "@/components/Citation";
import { TableOfContents, type TocItem } from "@/components/TableOfContents";
import { Button } from "@/components/ui/button";
import { references, referenceTopics } from "@/data/references";
import {
  softwareVersions,
  databaseVersions,
  qcCheckpoints,
  limitations,
  statisticalGuidance,
  methodsParagraph,
  environmentFiles,
  runnerScript,
} from "@/data/methods";
import { siteConfig } from "@/data/site";

export const metadata: Metadata = {
  title: "Methods & Reproducibility",
  description:
    "Pinned software and database versions, environment definitions, QC acceptance criteria, statistical guidance, known limitations, and a citable methods paragraph for the shotgun metagenomics workflow.",
};

const toc: TocItem[] = [
  { id: "provenance", label: "Data provenance" },
  { id: "software", label: "Software manifest" },
  { id: "databases", label: "Reference databases" },
  { id: "environments", label: "Environments" },
  { id: "runner", label: "Executable pipeline" },
  { id: "qc-criteria", label: "QC acceptance criteria" },
  { id: "statistics", label: "Statistical analysis" },
  { id: "limitations", label: "Limitations" },
  { id: "methods-text", label: "Methods paragraph" },
  { id: "bibliography", label: "Bibliography" },
];

function Section({
  id,
  title,
  lede,
  children,
}: {
  id: string;
  title: string;
  lede?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28 mb-16">
      <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-3 tracking-tight">
        {title}
      </h2>
      {lede && (
        <p className="text-base text-foreground/90 leading-relaxed mb-6 max-w-prose">
          {lede}
        </p>
      )}
      {children}
    </section>
  );
}

export default function MethodsPage() {
  return (
    <div className="page-atmo pt-24 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <header className="max-w-3xl mb-14">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-eyebrow mb-3">
            Reproducibility record
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-5 tracking-tight">
            Methods &amp; <span className="text-gradient">Reproducibility</span>
          </h1>
          <p className="text-lg text-foreground/90 leading-relaxed">
            Everything needed to re-run, cite, or challenge this workflow: exact
            software and database versions, environment definitions, objective
            quality gates, the statistical treatment the data actually supports,
            and a plain statement of what the design cannot answer.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Button variant="glow" asChild>
              <Link href="/workflow">
                Step-by-step pipeline
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <a href="#methods-text">
                <FileText className="w-4 h-4" />
                Jump to methods paragraph
              </a>
            </Button>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row gap-12">
          <aside className="lg:w-56 shrink-0 order-2 lg:order-1">
            <div className="lg:sticky lg:top-28">
              <TableOfContents items={toc} />
            </div>
          </aside>

          <div className="flex-1 min-w-0 max-w-3xl order-1 lg:order-2">
            {/* ── Provenance ────────────────────────────────────────── */}
            <Section
              id="provenance"
              title="Data provenance"
              lede="Public paired-end shotgun metagenomes retrieved from the European Nucleotide Archive. Accessions are given in full so the exact input files can be recovered."
            >
              <div className="grid gap-4 sm:grid-cols-3 mb-6">
                {[
                  { label: "BioProject", value: siteConfig.studyExample },
                  { label: "Healthy run", value: siteConfig.sampleIds.healthy },
                  { label: "Disease run", value: siteConfig.sampleIds.disease },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-border bg-surface p-4"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-subtle mb-1">
                      {item.label}
                    </p>
                    <p className="font-mono text-sm text-brand-strong">{item.value}</p>
                  </div>
                ))}
              </div>

              <CodeBlock
                language="bash"
                caption="The ENA filereport API returns run accessions, library layout, and FTP paths as TSV — the authoritative manifest for a download. Record it alongside your results."
                code={`# Retrieve the run manifest for the study
wget "https://www.ebi.ac.uk/ena/portal/api/filereport?accession=${siteConfig.studyExample}&result=read_run&fields=run_accession,library_layout,read_count,base_count,fastq_ftp,fastq_md5&format=tsv" \\
  -O ${siteConfig.studyExample}.tsv

# Verify integrity after download — never skip this
md5sum -c checksums.md5`}
              />

              <Callout variant="warning" title="Verify checksums">
                ENA publishes an MD5 for every FASTQ in the{" "}
                <code className="text-brand-strong text-[13px]">fastq_md5</code>{" "}
                field. A silently truncated download produces a valid-looking
                FASTQ and a wrong taxonomic profile. Check hashes before the
                first tool runs.
              </Callout>
            </Section>

            {/* ── Software ──────────────────────────────────────────── */}
            <Section
              id="software"
              title="Software manifest"
              lede="A metagenomic result is a function of the software that produced it. These are the versions this workflow was executed with."
            >
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="stack-table w-full text-sm">
                  <thead>
                    <tr className="bg-surface border-b border-border">
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Tool
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Version
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Channel
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Role
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {softwareVersions.map((tool) => (
                      <tr
                        key={tool.name}
                        className="border-b border-border last:border-0 hover:bg-surface"
                      >
                        <td className="p-3 font-medium text-foreground whitespace-nowrap">
                          {tool.name}
                        </td>
                        <td data-label="Version" className="p-3 font-mono text-[13px] text-brand-strong whitespace-nowrap">
                          {tool.version}
                        </td>
                        <td data-label="Channel" className="p-3 font-mono text-[12px] text-muted-foreground">
                          {tool.channel}
                        </td>
                        <td data-label="Role" className="p-3 text-foreground/90">{tool.role}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4">
                <CitationList
                  ids={softwareVersions
                    .map((t) => t.citation)
                    .filter((c): c is string => Boolean(c))}
                />
              </div>
            </Section>

            {/* ── Databases ─────────────────────────────────────────── */}
            <Section
              id="databases"
              title="Reference databases"
              lede="Database release is as much a part of the result as the software version. Profiles built against different releases must not be merged into one table."
            >
              <div className="space-y-3">
                {databaseVersions.map((db) => (
                  <div
                    key={db.name}
                    className="rounded-xl border border-border bg-surface p-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-foreground flex items-center gap-2">
                        <Database
                          className="w-4 h-4 text-brand shrink-0"
                          aria-hidden="true"
                        />
                        {db.name}
                      </h3>
                      <span className="text-xs font-mono text-muted-foreground px-2 py-0.5 rounded bg-surface border border-border">
                        {db.size}
                      </span>
                    </div>
                    <p className="font-mono text-[13px] text-brand-strong mb-2 break-all">
                      {db.release}
                    </p>
                    <p className="text-sm text-foreground/90 mb-1">{db.role}</p>
                    {db.note && (
                      <p className="text-xs text-muted-foreground leading-relaxed mt-2">
                        {db.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </Section>

            {/* ── Environments ──────────────────────────────────────── */}
            <Section
              id="environments"
              title="Environments"
              lede="One environment per pipeline stage. Isolation is not fastidiousness — HUMAnN 3.9 and current MetaPhlAn pin incompatible Python versions, so a single shared environment cannot hold both."
            >
              {environmentFiles.map((env) => (
                <div key={env.name}>
                  <CodeBlock
                    code={env.content}
                    filename={env.name}
                    language="yaml"
                    highlight={false}
                    caption={env.description}
                  />
                </div>
              ))}

              <CodeBlock
                language="bash"
                caption="Create every environment from its lockfile, then record the resolved package list next to your results."
                code={`for env in qc hostrm metaphlan humann; do
  micromamba create -y -f "\${env}-env.yml" -p "$PROJECT/envs/\${env}-env"
  micromamba list -p "$PROJECT/envs/\${env}-env" > "$PROJECT/logs/\${env}-env.versions.txt"
done`}
              />

              <Callout variant="tip" title="Record, do not reconstruct">
                <p>
                  <code className="text-brand-strong text-[13px]">
                    micromamba list
                  </code>{" "}
                  captures the fully resolved dependency set, including
                  transitive pins your YAML never mentions. Six months later that
                  file is the difference between reproducing a result and
                  approximating it.
                </p>
              </Callout>
            </Section>

            {/* ── Runner ────────────────────────────────────────────── */}
            <Section
              id="runner"
              title="Executable pipeline"
              lede="The whole per-sample workflow as one script. Reading it top to bottom is the fastest way to understand how the stages connect."
            >
              <CodeBlock
                code={runnerScript}
                filename="run_sample.sh"
                language="bash"
                caption="Run with: ./run_sample.sh SRR6303066 healthy — after exporting PROJECT, PRJ, and THREADS."
              />

              <Callout variant="pitfall" title="set -euo pipefail is load-bearing">
                <p>
                  Without it, a failed alignment leaves an empty FASTQ, the next
                  tool consumes it happily, and you get a profile built from
                  nothing. Bioinformatics pipelines fail quietly far more often
                  than they crash.
                </p>
              </Callout>
            </Section>

            {/* ── QC criteria ───────────────────────────────────────── */}
            <Section
              id="qc-criteria"
              title="QC acceptance criteria"
              lede="Thresholds decided before looking at results. Gates chosen after seeing the data are not quality control — they are selection."
            >
              <div className="overflow-hidden rounded-xl border border-border">
                <table className="stack-table w-full text-sm">
                  <thead>
                    <tr className="bg-surface border-b border-border">
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Metric
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-ink-700/90">
                        Target
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-ink-700">
                        Investigate if
                      </th>
                      <th scope="col" className="text-left p-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Where to look
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {qcCheckpoints.map((check) => (
                      <tr
                        key={check.metric}
                        className="border-b border-border last:border-0 align-top hover:bg-surface"
                      >
                        <td className="p-3 font-medium text-foreground">
                          {check.metric}
                        </td>
                        <td data-label="Target" className="p-3 text-foreground/90">{check.target}</td>
                        <td data-label="Investigate if" className="p-3 text-muted-foreground">
                          {check.investigateIf}
                        </td>
                        <td data-label="Where to look" className="p-3 font-mono text-[12px] text-muted-foreground">
                          {check.source}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Callout variant="note" title="Host fraction is sample-type dependent">
                <p>
                  A 0.08% host rate in stool and a 4.73% rate in a paired disease
                  sample are both unremarkable. Biopsy, saliva, and skin
                  routinely exceed 50% host DNA, which is why depletion is
                  evaluated against the expectation for the sample type rather
                  than a universal cut-off.
                </p>
                <CitationList ids={["hostdepletion"]} className="mt-3" />
              </Callout>
            </Section>

            {/* ── Statistics ────────────────────────────────────────── */}
            <Section
              id="statistics"
              title="Statistical analysis"
              lede="Profiling produces a table; it does not produce a finding. These are the decisions that determine whether the table supports a claim."
            >
              <div className="space-y-4">
                {statisticalGuidance.map((item) => (
                  <details
                    key={item.id}
                    className="group rounded-xl border border-border bg-surface overflow-hidden"
                    open
                  >
                    <summary className="cursor-pointer list-none p-5 font-medium text-foreground hover:bg-surface transition-colors flex items-start gap-3">
                      <span className="text-brand-strong mt-0.5 shrink-0 transition-transform group-open:rotate-90">
                        ▸
                      </span>
                      {item.question}
                    </summary>
                    <div className="px-5 pb-5 pl-11">
                      <p className="text-sm text-foreground/90 leading-relaxed">
                        {item.answer}
                      </p>
                      {item.citations && (
                        <CitationList ids={item.citations} className="mt-3" />
                      )}
                    </div>
                  </details>
                ))}
              </div>

              <CodeBlock
                language="r"
                filename="compositional_analysis.R"
                highlight={false}
                caption="A defensible starting point: CLR transform, Aitchison ordination, and PERMANOVA with a dispersion check."
                code={`library(vegan)
library(compositions)

# MetaPhlAn merged table: taxa in rows, samples in columns
abund <- read.delim("merged_metaphlan.tsv", row.names = 1, skip = 1)
species <- abund[grepl("s__", rownames(abund)) & !grepl("t__", rownames(abund)), ]

# Prevalence filter decided BEFORE looking at group labels
keep <- rowSums(species > 0.01) >= ceiling(0.2 * ncol(species))
species <- species[keep, ]

# CLR requires zero replacement; a small pseudocount is the simple option
clr_mat <- t(compositions::clr(t(species) + 1e-6))

# Aitchison distance = Euclidean distance on CLR values
d <- dist(t(clr_mat), method = "euclidean")

# Test group separation, then check it is not just a dispersion difference
adonis2(d ~ condition, data = metadata, permutations = 999)
anova(betadisper(d, metadata$condition))`}
              />
            </Section>

            {/* ── Limitations ───────────────────────────────────────── */}
            <Section
              id="limitations"
              title="Limitations"
              lede="What this design cannot support, stated plainly. Every item here is a question a reviewer will ask."
            >
              <div className="space-y-4">
                {limitations.map((limitation, index) => (
                  <article
                    key={limitation.id}
                    className="rounded-xl border border-border bg-surface p-5"
                  >
                    <div className="flex items-start gap-3 mb-3">
                      <span className="shrink-0 w-6 h-6 rounded-md bg-ink-600/15 border border-border-strong text-ink-700 text-[11px] font-bold flex items-center justify-center tabular-nums">
                        {index + 1}
                      </span>
                      <h3 className="font-semibold text-foreground leading-snug pt-0.5">
                        {limitation.title}
                      </h3>
                    </div>
                    <p className="text-sm text-foreground/90 leading-relaxed mb-3 pl-9">
                      {limitation.body}
                    </p>
                    <div className="pl-9">
                      <p className="text-sm text-foreground/90 leading-relaxed rounded-lg border-l-2 border-ink-300 bg-ink-600/[0.04] pl-4 py-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-700 block mb-1">
                          What to do instead
                        </span>
                        {limitation.mitigation}
                      </p>
                      {limitation.citations && (
                        <CitationList
                          ids={limitation.citations}
                          className="mt-3"
                        />
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </Section>

            {/* ── Methods paragraph ─────────────────────────────────── */}
            <Section
              id="methods-text"
              title="Methods paragraph"
              lede="A draft methods section matching the versions above. Edit the accessions and thresholds to match your run, then verify every number against your own logs."
            >
              <div className="rounded-xl border border-border-strong bg-ink-600/[0.04] overflow-hidden">
                <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-border-strong bg-ink-600/[0.05]">
                  <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-brass-800">
                    <Package className="w-3.5 h-3.5" aria-hidden="true" />
                    Draft — verify before submission
                  </span>
                  <CopyButton
                    text={methodsParagraph}
                    label="Copy paragraph"
                    copiedLabel="Copied"
                  />
                </div>
                <p className="p-5 text-sm text-foreground leading-[1.8]">
                  {methodsParagraph}
                </p>
              </div>

              <Callout variant="warning" title="This is a template, not your methods">
                <p>
                  The numbers above describe this worked example. Substitute your
                  own accessions, versions, database releases, and QC outcomes.
                  A methods section copied without checking is a retraction
                  waiting to happen.
                </p>
              </Callout>
            </Section>

            {/* ── Bibliography ──────────────────────────────────────── */}
            <Section
              id="bibliography"
              title="Bibliography"
              lede={`${references.length} primary sources, grouped by topic. Every entry exports as BibTeX.`}
            >
              <Bibliography
                references={references}
                groups={referenceTopics}
              />
            </Section>
          </div>
        </div>
      </div>
    </div>
  );
}
