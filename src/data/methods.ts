/**
 * Everything a reader needs to reproduce, defend, or criticise this pipeline:
 * pinned versions, objective QC thresholds, statistical guidance, and an
 * honest list of what the design cannot support.
 */

import type {
  SoftwareVersion,
  DatabaseVersion,
  Limitation,
  QcCheckpoint,
} from "@/types";

/**
 * Exact versions this workflow was executed with. Pin these — a metagenomic
 * result is only interpretable against the software and database version that
 * produced it.
 */
export const softwareVersions: SoftwareVersion[] = [
  { name: "micromamba", version: "2.4.0", channel: "conda-forge", role: "Environment manager" },
  { name: "FastQC", version: "0.12.1", channel: "bioconda", role: "Read quality assessment", citation: "fastqc" },
  { name: "fastp", version: "1.0.1", channel: "bioconda", role: "Adapter/quality trimming", citation: "fastp" },
  { name: "MultiQC", version: "1.32", channel: "bioconda", role: "QC aggregation", citation: "multiqc" },
  { name: "Bowtie2", version: "2.5.4", channel: "bioconda", role: "Host read alignment", citation: "bowtie2" },
  { name: "SAMtools", version: "1.21", channel: "bioconda", role: "Alignment handling", citation: "samtools" },
  { name: "MetaPhlAn", version: "4.2.4", channel: "bioconda", role: "Taxonomic profiling", citation: "metaphlan4" },
  { name: "HUMAnN", version: "3.9", channel: "biobakery", role: "Functional profiling", citation: "biobakery3" },
  { name: "DIAMOND", version: "2.1.9", channel: "bioconda", role: "Translated protein search", citation: "diamond" },
  { name: "Python", version: "3.10 (QC) / 3.9 (HUMAnN)", channel: "conda-forge", role: "Runtime" },
];

export const databaseVersions: DatabaseVersion[] = [
  {
    name: "CHOCOPhlAn SGB (MetaPhlAn)",
    release: "mpa_vJan25_CHOCOPhlAnSGB_202503",
    size: "~33 GB",
    role: "Clade-specific marker genes",
    note: "Profiles generated against different CHOCOPhlAn releases are not directly comparable. Always report the release string.",
  },
  {
    name: "ChocoPhlAn (HUMAnN nucleotide)",
    release: "full_chocophlan.v201901_v31",
    size: "~16 GB",
    role: "Pangenome nucleotide search",
    note: "Skipped entirely in protein-only mode.",
  },
  {
    name: "UniRef50 (DIAMOND)",
    release: "uniref50_annotated_v201901b",
    size: "~20 GB",
    role: "Translated protein search",
    note: "UniRef90 is the HUMAnN default and gives finer functional resolution for well-characterised communities such as human gut.",
  },
  {
    name: "GRCh38 primary assembly",
    release: "GENCODE release 43",
    size: "~3 GB (+ ~4 GB index)",
    role: "Human host reference",
    note: "The primary assembly omits ALT contigs and decoys. The GRCh38 no-alt analysis set captures more host reads.",
  },
];

/**
 * Objective gates. Each row is something you can check without judgement calls,
 * which is what makes a QC section reproducible rather than decorative.
 */
export const qcCheckpoints: QcCheckpoint[] = [
  {
    metric: "Median per-base quality",
    target: "≥ Q30 across the read body",
    investigateIf: "Median drops below Q20 before the final 10 bp",
    source: "FastQC → Per base sequence quality",
  },
  {
    metric: "Adapter content after trimming",
    target: "< 1%",
    investigateIf: "Any position exceeds 5%: check the adapter sequence used",
    source: "FastQC → Adapter content",
  },
  {
    metric: "Read retention through fastp",
    target: "> 80% of read pairs kept",
    investigateIf: "< 70%: usually a failing library or an over-aggressive quality filter",
    source: "fastp JSON → filtering_result",
  },
  {
    metric: "Duplication level",
    target: "< 30% for a typical stool library",
    investigateIf: "> 50%: over-amplified library, low input DNA",
    source: "FastQC → Sequence duplication levels",
  },
  {
    metric: "Host alignment rate",
    target: "Stool: < 5%. Biopsy, saliva, skin: 50 to 90% is normal",
    investigateIf: "Unexpectedly high for the sample type: check for host contamination during extraction",
    source: "Bowtie2 stderr → overall alignment rate",
  },
  {
    metric: "Non-host depth after removal",
    target: "≥ 1 to 2 M reads for species-level MetaPhlAn; ≥ 5 M for HUMAnN pathways; ≥ 20 M for assembly",
    investigateIf: "Below the threshold for your intended analysis: the sample cannot support it",
    source: "seqkit stats / FastQC on host-removed FASTQ",
  },
  {
    metric: "MetaPhlAn unclassified fraction",
    target: "< 20 to 30% for human gut",
    investigateIf: "Higher: either a poorly characterised community or upstream QC failure",
    source: "MetaPhlAn profile → UNCLASSIFIED row",
  },
  {
    metric: "HUMAnN unaligned reads",
    target: "Depends heavily on community and UniRef level",
    investigateIf: "> 50% unaligned: consider UniRef90, deeper sequencing, or accept limited functional coverage",
    source: "HUMAnN log → total reads unaligned after translated search",
  },
];

/**
 * Honest limitations. A research page that omits these is marketing.
 */
export const limitations: Limitation[] = [
  {
    id: "sample-size",
    title: "One sample per group supports description, not inference",
    body:
      "The worked example compares a single healthy run against a single disease run. Any difference observed between them is confounded with individual variation, extraction batch, sequencing run, and read depth. There is no way to separate biological signal from noise at n = 1.",
    mitigation:
      "Treat single-sample output as a pipeline smoke test. For inference, plan a cohort, keep condition balanced across extraction and sequencing batches, and record covariates (age, BMI, antibiotics, diet, collection method) as study metadata.",
    citations: ["quince2017", "bestpractice"],
  },
  {
    id: "compositionality",
    title: "Relative abundances are compositional",
    body:
      "MetaPhlAn and normalised HUMAnN tables sum to a constant. Abundances are therefore not independent: one taxon increasing forces every other to appear to decrease. Standard tests (t-test, Wilcoxon, Pearson correlation) applied directly to proportions produce inflated false positive rates.",
    mitigation:
      "Work in log-ratio space, using the centred log-ratio (CLR) transform and Aitchison distance for ordination, or use a method built for compositions such as ANCOM-BC or ALDEx2. Report results from at least two differential-abundance methods and treat the intersection as the confident set.",
    citations: ["compositional", "ancombc", "aldex2", "nearing2022"],
  },
  {
    id: "pooling",
    title: "Concatenating samples before HUMAnN destroys per-sample variance",
    body:
      "Merging every healthy FASTQ into one file and every disease FASTQ into another produces two aggregate profiles. This is convenient and cheap, but the resulting table has no within-group variance, so no dispersion can be estimated and no test can be run.",
    mitigation:
      "Run HUMAnN per sample and join afterwards with humann_join_tables. Pool only for a quick look at whether the pipeline runs end to end.",
  },
  {
    id: "reference-bias",
    title: "Marker-gene profiling cannot see what is not in the database",
    body:
      "MetaPhlAn assigns reads to clade-specific markers derived from known genomes. Organisms with no representative in CHOCOPhlAn are invisible: they land in the unclassified fraction rather than being reported as novel. This bias is strongest in under-studied environments (soil, marine, non-human hosts).",
    mitigation:
      "Report the unclassified fraction alongside every profile. For novel-taxon discovery, complement read-based profiling with assembly and binning to recover MAGs. MetaPhlAn 4's SGB model narrows but does not close this gap.",
    citations: ["metaphlan4", "cami2", "sun2021bench"],
  },
  {
    id: "db-version",
    title: "Database version is part of the result",
    body:
      "A taxonomic profile is a function of both the reads and the marker database. Re-running the same FASTQ against a newer CHOCOPhlAn release changes clade names, splits and merges SGBs, and shifts abundances. Profiles from different releases must not be merged into one table.",
    mitigation:
      "Pin the release string (mpa_vJan25_CHOCOPhlAnSGB_202503 here), report it in the methods section, and re-profile all samples together whenever you upgrade.",
  },
  {
    id: "protein-only",
    title: "Protein-only HUMAnN loses species stratification",
    body:
      "Bypassing the prescreen and nucleotide search removes the pangenome step that attributes gene families to individual species. The output is community-level only: you learn that a pathway is present and abundant, not which organism carries it. Because every read is routed to translated search, wall-clock time often increases rather than decreasing.",
    mitigation:
      "Use protein-only mode when disk is the binding constraint and community-level function is sufficient. Run the full tiered search whenever you need to attribute function to taxa.",
    citations: ["biobakery3"],
  },
  {
    id: "absolute-abundance",
    title: "Relative abundance is not absolute abundance",
    body:
      "Sequencing measures proportions. A taxon can hold a constant absolute load while its relative abundance falls simply because total microbial biomass rose. Disease states that change total load (inflammation, antibiotics, diarrhoea) make this failure mode common rather than exotic.",
    mitigation:
      "Add an orthogonal measurement of microbial load (flow cytometry, qPCR of 16S copies, or a synthetic spike-in) if absolute claims matter to the conclusion.",
    citations: ["compositional"],
  },
  {
    id: "depth",
    title: "Detection sensitivity is bounded by depth",
    body:
      "Rare taxa and low-abundance gene families are absent from shallow libraries in a way that is indistinguishable from true absence. Comparing samples with very different depths creates apparent differences that are purely technical.",
    mitigation:
      "Report per-sample non-host depth. Keep depth comparable across groups by design; if it is not, include it as a covariate rather than rarefying to the shallowest sample.",
    citations: ["shallow", "rarefy", "hostdepletion"],
  },
];

/** Practical statistical guidance for the downstream step. */
export const statisticalGuidance = [
  {
    id: "normalisation",
    question: "How should I normalise before comparing samples?",
    answer:
      "HUMAnN gene families are reported in RPK, which scales with library size, so never compare RPK across samples. Normalise with humann_renorm_table (--units cpm or relpop) first. MetaPhlAn already reports relative abundance, so no further depth normalisation is needed, but a CLR transform is still required before most statistical tests.",
    citations: ["compositional", "rarefy"],
  },
  {
    id: "ordination",
    question: "Which distance and ordination should I use?",
    answer:
      "For compositional profiles, Aitchison distance (Euclidean distance on CLR-transformed abundances) with PCA is the principled choice. Bray-Curtis with PCoA remains the field convention and is acceptable if you say so explicitly; test group separation with PERMANOVA (vegan::adonis2) and always check dispersion with betadisper, since PERMANOVA confounds location and dispersion differences.",
    citations: ["compositional", "phyloseq"],
  },
  {
    id: "differential",
    question: "Which differential-abundance method?",
    answer:
      "No method dominates across datasets. Benchmarks show large disagreement between tools, so run at least two with different assumptions, for example ANCOM-BC and ALDEx2, and report both the union and the intersection. Always control the false discovery rate (Benjamini-Hochberg) across the full feature set, not per-taxon.",
    citations: ["nearing2022", "ancombc", "aldex2"],
  },
  {
    id: "prevalence",
    question: "Should I filter low-prevalence features?",
    answer:
      "Yes, and decide the rule before you look at the results. A common choice is retaining features present above a small abundance threshold in at least 10 to 20% of samples. Prevalence filtering reduces the multiple-testing burden; abundance-based filtering that depends on group labels does not, that is circular and inflates significance.",
    citations: ["nearing2022"],
  },
  {
    id: "alpha",
    question: "How do I report diversity?",
    answer:
      "Alpha diversity from marker-based profiles reflects the database as much as the community, so report which profiler and release produced it. Give both a richness-weighted index (observed species) and an evenness-weighted one (Shannon), and note that neither is comparable across profilers or database versions.",
    citations: ["sun2021bench"],
  },
];

/**
 * A methods paragraph the reader can paste into a manuscript and edit.
 * Kept in one place so it stays in sync with the version tables above.
 */
export const methodsParagraph = `Paired-end shotgun metagenomic reads were retrieved from the European Nucleotide Archive (study PRJNA801448). Read quality was assessed with FastQC v0.12.1 (Andrews, 2010). Adapters and low-quality bases were removed with fastp v1.0.1 (Chen et al., 2018) using default quality thresholds, and quality was re-assessed after trimming. Human host reads were depleted by aligning trimmed pairs to the GRCh38 primary assembly (GENCODE release 43) with Bowtie2 v2.5.4 (Langmead & Salzberg, 2012) in --very-sensitive mode; read pairs failing to align concordantly were retained as the microbial fraction. QC metrics from all three stages were aggregated with MultiQC v1.32 (Ewels et al., 2016). Taxonomic profiles were generated with MetaPhlAn v4.2.4 (Blanco-Míguez et al., 2023) against the CHOCOPhlAn SGB database release mpa_vJan25_CHOCOPhlAnSGB_202503. Functional profiles were generated with HUMAnN v3.9 (Beghini et al., 2021) using translated search against UniRef50 with DIAMOND v2.1.9 (Buchfink et al., 2021); the taxonomic prescreen and nucleotide search were bypassed, so gene families are reported at community level without species stratification. Gene family abundances were normalised to copies per million with humann_renorm_table prior to comparison. All environments were created with micromamba v2.4.0; exact package versions are listed in the accompanying environment files.`;

/** Reproducible environment definitions, ready to write to disk. */
export const environmentFiles = [
  {
    name: "qc-env.yml",
    description: "Read QC, trimming, and report aggregation.",
    content: `name: qc-env
channels: [conda-forge, bioconda, defaults]
dependencies:
  - python=3.10
  - fastqc=0.12.1
  - fastp=1.0.1
  - multiqc=1.32
  - seqkit=2.8.2`,
  },
  {
    name: "hostrm-env.yml",
    description: "Host depletion against GRCh38.",
    content: `name: hostrm-env
channels: [conda-forge, bioconda, defaults]
dependencies:
  - bowtie2=2.5.4
  - samtools=1.21
  - pigz=2.8`,
  },
  {
    name: "metaphlan-env.yml",
    description: "Marker-gene taxonomic profiling.",
    content: `name: metaphlan-env
channels: [conda-forge, bioconda, defaults]
dependencies:
  - python=3.10
  - metaphlan=4.2.4
  - bowtie2=2.5.4`,
  },
  {
    name: "humann-env.yml",
    description: "Functional profiling. Pinned to Python 3.9 for HUMAnN 3.9.",
    content: `name: humann-env
channels: [biobakery, conda-forge, bioconda, defaults]
dependencies:
  - python=3.9
  - humann=3.9
  - diamond=2.1.9
  - bowtie2=2.5.4`,
  },
];

/** Minimal end-to-end driver script for one paired sample. */
export const runnerScript = `#!/usr/bin/env bash
# Single-sample shotgun metagenomics pipeline.
# Usage: ./run_sample.sh <sample_id> <condition>
#
# set -euo pipefail is not optional: without it a failed step is silently
# skipped and the next tool runs on stale or empty input.
set -euo pipefail

SAMPLE="\${1:?usage: run_sample.sh <sample_id> <condition>}"
COND="\${2:?usage: run_sample.sh <sample_id> <condition>}"

PROJECT="\${PROJECT:-$HOME/metagenomics}"
PRJ="\${PRJ:-PRJNA801448}"
THREADS="\${THREADS:-8}"
MPA_DB="mpa_vJan25_CHOCOPhlAnSGB_202503"

RAW="$PROJECT/raw/$PRJ/$COND"
TRIM="$PROJECT/trimmed/$PRJ/$COND"
NOHOST="$PROJECT/host_removed/$PRJ/$COND"
QC="$PROJECT/fastqc/$PRJ/$COND"
LOGS="$PROJECT/logs/$PRJ/$COND"
mkdir -p "$TRIM" "$NOHOST" "$QC" "$LOGS"

echo "[1/5] FastQC on raw reads"
micromamba run -p "$PROJECT/envs/qc-env" \\
  fastqc -t "$THREADS" "$RAW/\${SAMPLE}"_{1,2}.fastq.gz -o "$QC"

echo "[2/5] fastp trimming"
micromamba run -p "$PROJECT/envs/qc-env" fastp \\
  -i "$RAW/\${SAMPLE}_1.fastq.gz" -I "$RAW/\${SAMPLE}_2.fastq.gz" \\
  -o "$TRIM/\${SAMPLE}_R1.trim.fastq.gz" -O "$TRIM/\${SAMPLE}_R2.trim.fastq.gz" \\
  --detect_adapter_for_pe \\
  -h "$QC/\${SAMPLE}_fastp.html" -j "$QC/\${SAMPLE}_fastp.json" \\
  -w "$THREADS" 2> "$LOGS/\${SAMPLE}_fastp.log"

echo "[3/5] Host depletion against GRCh38"
micromamba run -p "$PROJECT/envs/hostrm-env" bowtie2 \\
  --very-sensitive -p "$THREADS" \\
  -x "$PROJECT/dbs/human/GRCh38/GRCh38_index" \\
  -1 "$TRIM/\${SAMPLE}_R1.trim.fastq.gz" -2 "$TRIM/\${SAMPLE}_R2.trim.fastq.gz" \\
  --un-conc-gz "$NOHOST/\${SAMPLE}_nohost_R%.fastq.gz" \\
  -S /dev/null 2> "$LOGS/\${SAMPLE}_bowtie2.log"

# The alignment rate is a QC gate, not a log line to ignore.
grep 'overall alignment rate' "$LOGS/\${SAMPLE}_bowtie2.log"

echo "[4/5] MetaPhlAn taxonomic profiling"
micromamba run -p "$PROJECT/envs/metaphlan-env" metaphlan \\
  "$NOHOST/\${SAMPLE}_nohost_R1.fastq.gz,$NOHOST/\${SAMPLE}_nohost_R2.fastq.gz" \\
  --input_type fastq --db_dir "$PROJECT/dbs/metaphlan" -x "$MPA_DB" \\
  --nproc "$THREADS" --unclassified_estimation \\
  --bowtie2out "$PROJECT/metaphlan/$PRJ/$COND/\${SAMPLE}.bowtie2.bz2" \\
  -o "$PROJECT/metaphlan/$PRJ/$COND/\${SAMPLE}_profile.txt"

echo "[5/5] HUMAnN functional profiling"
micromamba run -p "$PROJECT/envs/humann-env" humann \\
  --input "$NOHOST/\${SAMPLE}_nohost_R1.fastq.gz" \\
  --output "$PROJECT/humann/$PRJ/$COND" \\
  --threads "$THREADS" \\
  --taxonomic-profile "$PROJECT/metaphlan/$PRJ/$COND/\${SAMPLE}_profile.txt"

echo "Done: $SAMPLE"`;
