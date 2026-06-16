import type { SystemRequirementTier, LearningPath, Tool, LearnSection } from "@/types";
import { siteConfig } from "@/data/site";

export const keyInsights = {
  studyId: siteConfig.studyExample,
  healthyRun: siteConfig.sampleIds.healthy,
  diseaseRun: siteConfig.sampleIds.disease,
  stats: [
    { label: "Healthy host alignment", value: "0.08%" },
    { label: "Disease host alignment", value: "4.73%" },
    { label: "MetaPhlAn database", value: "~33 GB" },
    { label: "HUMAnN runtime (large sample)", value: "~15 hrs" },
  ],
};

export const navLinks = [
  { href: "/learn", label: "Learn" },
  { href: "/workflow", label: "Workflow" },
  { href: "/tools", label: "Tools" },
  { href: "/research", label: "Research" },
  { href: "/about", label: "About" },
];

export const systemRequirements: SystemRequirementTier[] = [
  {
    id: "beginner",
    title: "Beginner",
    cpu: "4 CPU Cores",
    ram: "8GB RAM",
    storage: "50GB Storage (+ databases)",
    accent: "coral",
  },
  {
    id: "recommended",
    title: "Recommended",
    cpu: "8 CPU Cores",
    ram: "32GB RAM",
    storage: "200GB SSD (+ ~50GB databases)",
    accent: "amber",
  },
  {
    id: "research",
    title: "Research",
    cpu: "16+ CPU Cores",
    ram: "64GB RAM",
    storage: "1TB SSD (MetaPhlAn ~33GB + HUMAnN DBs)",
    accent: "rose",
  },
];

export const metagenomicsOverviewSteps = [
  { id: "sample", label: "Sample", description: "Environmental or clinical specimen" },
  { id: "extraction", label: "DNA Extraction", description: "Isolate total microbial DNA" },
  { id: "sequencing", label: "Sequencing", description: "Shotgun sequencing on NGS platform" },
  { id: "fastq", label: "FASTQ", description: "Paired _1 / _2 raw reads" },
  { id: "analysis", label: "QC → Host removal → Profiling", description: "Full production pipeline" },
  { id: "insight", label: "Biological Insight", description: "Taxa, pathways, comparisons" },
];

export const learningPaths: LearningPath[] = [
  {
    id: "beginner",
    title: "Beginner",
    level: "beginner",
    topics: ["Linux & Directory Setup", "ENA/NCBI Download", "FASTQ & FastQC"],
    accent: "coral",
  },
  {
    id: "intermediate",
    title: "Intermediate",
    level: "intermediate",
    topics: ["fastp Trimming", "GRCh38 Host Removal", "MultiQC Reporting"],
    accent: "amber",
  },
  {
    id: "advanced",
    title: "Advanced",
    level: "advanced",
    topics: ["MetaPhlAn Taxonomy", "HUMAnN Functional Profiling", "Downstream Analysis"],
    accent: "rose",
  },
];

export const tools: Tool[] = [
  {
    id: "fastqc",
    name: "FastQC",
    shortDescription: "Quality control at raw, trimmed, and host-removed stages.",
    description:
      "FastQC is run three times in the production pipeline: on raw reads, after fastp trimming, and after GRCh38 host removal. Each run produces per-read HTML and ZIP reports.",
    whyUse:
      "Essential for detecting sequencing errors, adapters, and quality drop-offs before profiling. Compare before/after trimming in MultiQC.",
    installation: [
      "conda create -p $PROJECT/envs/qc-env -c conda-forge -c bioconda python=3.10 fastqc fastp multiqc",
      "conda activate $PROJECT/envs/qc-env",
    ],
    commands: [
      "fastqc -t 4 $PROJECT/raw/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "fastqc -t 4 $PROJECT/trimmed/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "fastqc -t 4 $PROJECT/host_removed/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
    ],
    outputInterpretation:
      "Output: S01_1_fastqc.html, S01_1_fastqc.zip per input file. After trimming: S01_R1.trim_fastqc.html. Check per-base quality, adapter content, duplication, and GC modules.",
    commonErrors: [
      "Out of memory — reduce threads with -t or split large files",
      "Missing Java — FastQC requires Java 11+",
      "Empty output dir — create -o directory first",
    ],
    references: [
      { title: "FastQC GitHub", url: "https://github.com/s-andrews/FastQC" },
      { title: "FastQC Project", url: "https://www.bioinformatics.babraham.ac.uk/projects/fastqc/" },
    ],
    category: "qc",
  },
  {
    id: "fastp",
    name: "fastp",
    shortDescription: "Pair-wise trimming with per-sample HTML/JSON reports.",
    description:
      "Loops over *_1.fastq.gz pairs, outputs ${sample}_R1.trim.fastq.gz and writes fastp HTML/JSON into the fastqc directory for MultiQC aggregation.",
    whyUse:
      "Single-command adapter trimming and quality filtering. Generates reports that feed directly into MultiQC alongside FastQC.",
    installation: ["Included in qc-env: conda install -c bioconda fastp"],
    commands: [
      "for r1 in *_1.fastq.gz; do",
      "  r2=\"${r1/_1.fastq.gz/_2.fastq.gz}\"",
      "  sample=$(basename \"$r1\" _1.fastq.gz)",
      "  fastp -i \"$r1\" -I \"$r2\" \\",
      "    -o $PROJECT/trimmed/$PRJ/healthy/${sample}_R1.trim.fastq.gz \\",
      "    -O $PROJECT/trimmed/$PRJ/healthy/${sample}_R2.trim.fastq.gz \\",
      "    -h $PROJECT/fastqc/$PRJ/healthy/${sample}_fastp.html \\",
      "    -j $PROJECT/fastqc/$PRJ/healthy/${sample}_fastp.json -w 4",
      "done",
    ],
    outputInterpretation:
      "trimmed/: S03_R1.trim.fastq.gz, S03_R2.trim.fastq.gz. Reports: S03_fastp.html, S03_fastp.json. Target >80% read retention.",
    commonErrors: [
      "Paired-end mismatch — verify _1/_2 naming",
      "Low retention — tune -q and -l quality thresholds",
    ],
    references: [{ title: "fastp GitHub", url: "https://github.com/OpenGene/fastp" }],
    category: "qc",
  },
  {
    id: "bowtie2",
    name: "Bowtie2 + GRCh38",
    shortDescription: "Human host read removal using GENCODE GRCh38 reference.",
    description:
      "Bowtie2 aligns trimmed pairs to GRCh38.primary_assembly.genome.fa.gz. Unmapped reads (--un-conc-gz) are retained as microbial reads for profiling.",
    whyUse:
      "Required for HUMAnN and assembly. MetaPhlAn ignores human at marker level, but host removal reduces compute and improves functional profiling.",
    installation: [
      "conda create -p $PROJECT/envs/hostrm-env -c conda-forge -c bioconda bowtie2 samtools bwa pigz",
      "wget -c https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_43/GRCh38.primary_assembly.genome.fa.gz",
      "bowtie2-build GRCh38.primary_assembly.genome.fa.gz GRCh38_index",
    ],
    commands: [
      "bowtie2 --very-sensitive -p 8 \\",
      "  -x $PROJECT/dbs/human/GRCh38/GRCh38_index \\",
      "  -1 \"$r1\" -2 \"$r2\" \\",
      "  --un-conc-gz $PROJECT/host_removed/$PRJ/healthy/${sample}_nohost_R%.fastq.gz \\",
      "  -S /dev/null 2> $PROJECT/logs/${sample}_bowtie2.log",
    ],
    outputInterpretation:
      "Outputs: S03_nohost_R1.fastq.gz, S03_nohost_R2.fastq.gz. Log shows alignment rate (e.g. 0.08% healthy, 4.73% disease).",
    commonErrors: [
      "Index not built — run bowtie2-build first",
      "Wrong reference path — verify GRCh38_index prefix",
      "Disk space — host_removed files are large",
    ],
    references: [
      { title: "Bowtie2", url: "https://github.com/BenLangmead/bowtie2" },
      { title: "GENCODE GRCh38", url: "https://www.gencodegenes.org/human/" },
    ],
    category: "host-removal",
  },
  {
    id: "multiqc",
    name: "MultiQC",
    shortDescription: "Single report for all QC stages.",
    description:
      "Aggregates FastQC (raw, trimmed, host-removed) and fastp modules into multiqc_report.html with heatmaps and exportable tables.",
    whyUse: "Compare all samples and QC stages in one dashboard for publications and troubleshooting.",
    installation: ["Included in qc-env"],
    commands: [
      "multiqc $PROJECT/fastqc/$PRJ -o $PROJECT/multiqc/$PRJ",
    ],
    outputInterpretation:
      "Key files: multiqc_report.html, multiqc_general_stats.txt, fastqc-status-check-heatmap.txt, fastp_filtered_reads_plot.txt.",
    commonErrors: [
      "No modules found — ensure FastQC/fastp outputs exist in search path",
      "Use -m fastqc,fastp to limit modules",
    ],
    references: [{ title: "MultiQC GitHub", url: "https://github.com/MultiQC/MultiQC" }],
    category: "reporting",
  },
  {
    id: "metaphlan",
    name: "MetaPhlAn 4",
    shortDescription: "Taxonomic profiling with CHOCOPhlAn vJan2025 markers.",
    description:
      "Profiles community composition from host-removed paired FASTQs. Produces per-sample profile.txt and map.bowtie2.bz2; merge with merge_metaphlan_tables.py.",
    whyUse:
      "Benchmarked faster and more precise than BLAST/MEGAN5. Uses clade-specific marker genes (~33 GB database).",
    installation: [
      "conda create -p $PROJECT/envs/metaphlan-env -c bioconda metaphlan bowtie2",
      "metaphlan --install --db_dir $PROJECT/dbs/metaphlan",
    ],
    commands: [
      "metaphlan \"$r1\",\"$r2\" --input_type fastq \\",
      "  --db_dir $PROJECT/dbs/metaphlan \\",
      "  -x mpa_vJan25_CHOCOPhlAnSGB_202503 --nproc 8 \\",
      "  --mapout $PROJECT/metaphlan/$PRJ/healthy/${sample}_map.bowtie2.bz2 \\",
      "  -o $PROJECT/metaphlan/$PRJ/healthy/${sample}_profile.txt",
      "merge_metaphlan_tables.py $PROJECT/metaphlan/$PRJ/healthy/*_profile.txt \\",
      "  > merged_healthy_metaphlan.tsv",
    ],
    outputInterpretation:
      "profile.txt: relative abundances, taxonomy, read counts, unclassified fraction. merged_*.tsv for barplots, heatmaps, PCA.",
    commonErrors: [
      "Database not installed — metaphlan --install",
      "Low mapping — check read quality and host removal",
    ],
    references: [
      { title: "MetaPhlAn 4", url: "https://github.com/biobakery/MetaPhlAn" },
    ],
    category: "profiling",
  },
  {
    id: "humann",
    name: "HUMAnN 3",
    shortDescription: "Pathway and gene family quantification via UniRef50.",
    description:
      "Functional profiling with ChocoPhlAn (nucleotide) and UniRef50 (DIAMOND). Bypass prescreen/nucleotide search when MetaPhlAn run externally.",
    whyUse:
      "Links community function to pathways. Outputs genefamilies.tsv, pathabundance.tsv, pathcoverage.tsv — normalize with humann_renorm_table.",
    installation: [
      "micromamba create -p $PROJECT/envs/humann-env -c biobakery -c bioconda humann diamond bowtie2",
      "humann_databases --download chocophlan full $PROJECT/dbs/humann/chocophlan",
      "humann_databases --download uniref uniref50_diamond $PROJECT/dbs/humann/uniref",
    ],
    commands: [
      "humann --input host_removed/combined/healthy_nohost_combined.fastq.gz \\",
      "  --output results/section3/humann/healthy --threads 4 \\",
      "  --bypass-prescreen --bypass-nucleotide-search",
      "humann_renorm_table --input *_genefamilies.tsv --output *_cpm.tsv --units cpm",
    ],
    outputInterpretation:
      "genefamilies.tsv (UniRef, RPK), pathabundance.tsv, pathcoverage.tsv. CPM normalization for cross-sample comparison. 15+ hours possible on large samples.",
    commonErrors: [
      "Database paths — humann_config --print",
      "Long runtime — use bypass flags after external MetaPhlAn",
      "Insufficient depth — recommend >5M reads",
    ],
    references: [
      { title: "HUMAnN 3 GitHub", url: "https://github.com/biobakery/humann" },
      { title: "HUMAnN Documentation", url: "https://huttenhower.sph.harvard.edu/humann/" },
    ],
    category: "profiling",
  },
];

export const learnSections: LearnSection[] = [
  {
    id: "metagenomics",
    title: "What is Metagenomics?",
    slug: "what-is-metagenomics",
    description: "Shotgun vs amplicon — who is there and what they can do.",
    content: [
      "Metagenomics studies genetic material recovered directly from environmental samples without culturing.",
      "Amplicon sequencing (e.g. 16S) targets one gene — cheaper, answers 'who is there?'",
      "Shotgun metagenomics sequences all DNA — answers who is there, which genes are present, and what functions they encode.",
      "This curriculum follows a production shotgun workflow: download → QC → host removal → MetaPhlAn → HUMAnN.",
    ],
  },
  {
    id: "data-download",
    title: "Downloading Data (NCBI / ENA)",
    slug: "data-download",
    description: "BioProject search, metadata TSV, and wget FASTQ retrieval.",
    content: [
      "Search NCBI with keywords (T2D, obesity, IBD) and note the BioProject ID (e.g. PRJNA801448).",
      "Hierarchy: Study (SRP) → Sample (SRS) → Experiment (SRX) → Run (SRR).",
      "Download metadata TSV from ENA filereport API with run_accession, library_layout, fastq_ftp fields.",
      "ENA FTP path: SRR6303066 → vol1/fastq/SRR630/006/SRR6303066/SRR6303066_1.fastq.gz",
      "Use wget -c to continue interrupted downloads. Each sample has _1 (forward) and _2 (reverse) files.",
    ],
    commands: [
      'wget "https://www.ebi.ac.uk/ena/portal/api/filereport?accession=PRJNA801448&result=read_run&fields=run_accession,library_layout,fastq_ftp&format=tsv" -O PRJNA801448.tsv',
      "wget -c https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_1.fastq.gz",
      "wget -c https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_2.fastq.gz",
    ],
  },
  {
    id: "directory-setup",
    title: "Directory Structure & Environments",
    slug: "directory-setup",
    description: "Project layout, conda envs, and reproducible organization.",
    content: [
      "Separate raw, trimmed, host_removed, fastqc, multiqc, metaphlan, humann, dbs, envs, logs, and results.",
      "Split by BioProject and condition: $PROJECT/raw/$PRJ/{healthy,disease}/",
      "Environments: sra-env, qc-env (fastqc/fastp/multiqc), hostrm-env (bowtie2), metaphlan-env, humann-env.",
      "Never mix raw and processed files — maintain tree structure from day one.",
    ],
    fileTree: [
      "metagenomics/",
      "├── raw/PRJNAxxxx/{healthy,disease}/",
      "├── trimmed/ host_removed/ fastqc/ multiqc/",
      "├── metaphlan/ humann/ results/",
      "├── dbs/human/GRCh38/  dbs/metaphlan/  dbs/humann/",
      "└── envs/ logs/ scripts/",
    ],
    commands: [
      "PROJECT=~/metagenomics",
      "PRJ=PRJNA801448",
      "mkdir -p $PROJECT/{raw,trimmed,host_removed,fastqc,multiqc,metaphlan,humann,dbs,envs,logs,results}",
      "for d in raw trimmed host_removed fastqc metaphlan humann; do",
      "  mkdir -p $PROJECT/$d/$PRJ/{healthy,disease}",
      "done",
    ],
  },
  {
    id: "shotgun",
    title: "What is Shotgun Sequencing?",
    slug: "shotgun-sequencing",
    description: "Random fragmentation of total community DNA.",
    content: [
      "Shotgun sequencing randomly fragments all DNA and sequences millions of short reads in parallel.",
      "Unlike 16S amplicon, shotgun captures all genomic content including functional genes.",
      "Paired-end data produces R1 and R2 files that must be processed together through the entire pipeline.",
      "Read depth determines sensitivity — deeper sequencing reveals rare taxa and functions.",
    ],
  },
  {
    id: "fastq",
    title: "FASTQ Files",
    slug: "fastq-files",
    description: "Naming conventions and paired-end structure.",
    content: [
      "FASTQ: four lines per read — header, sequence, separator, quality scores.",
      "Naming: S01_1.fastq.gz (R1), S01_2.fastq.gz (R2) for sample S01.",
      "After fastp: S01_R1.trim.fastq.gz, S01_R2.trim.fastq.gz.",
      "After host removal: S01_nohost_R1.fastq.gz, S01_nohost_R2.fastq.gz.",
      "Files are gzip-compressed (.fastq.gz) to reduce storage.",
    ],
  },
  {
    id: "linux",
    title: "Linux Basics",
    slug: "linux-basics",
    description: "Shell skills for metagenomics pipelines.",
    content: [
      "Navigate: cd, ls, pwd, tree. View: head, less, cat. Process: nohup, ps, top.",
      "Variables: PROJECT=~/metagenomics, PRJ=PRJNA801448 — set before each session.",
      "Loops: for r1 in *_1.fastq.gz; do ... done — standard for per-sample processing.",
      "conda activate $PROJECT/envs/qc-env — switch environments between pipeline stages.",
      "Redirect logs: 2> $PROJECT/logs/fastqc_raw.err",
    ],
  },
  {
    id: "qc",
    title: "Quality Control Pipeline",
    slug: "quality-control",
    description: "FastQC → fastp → FastQC → host removal → FastQC → MultiQC.",
    content: [
      "Stage 1: FastQC on RAW reads — assess adapters, quality, GC, duplication.",
      "Stage 2: fastp trimming — outputs trimmed FASTQ + per-sample HTML/JSON.",
      "Stage 3: FastQC on TRIMMED reads — confirm quality improvement.",
      "Stage 4: Bowtie2 host removal against GRCh38 — retain unmapped microbial reads.",
      "Stage 5: FastQC on HOST-REMOVED reads — final QC before profiling.",
      "Stage 6: MultiQC — aggregate all reports into multiqc_report.html.",
    ],
    commands: [
      "fastqc -t 4 $PROJECT/raw/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "multiqc $PROJECT/fastqc/$PRJ -o $PROJECT/multiqc/$PRJ",
    ],
  },
  {
    id: "host-removal",
    title: "Host Removal (GRCh38)",
    slug: "host-removal",
    description: "Remove human reads with Bowtie2 and GENCODE reference.",
    content: [
      "Download GRCh38.primary_assembly.genome.fa.gz from GENCODE release 43.",
      "Index with bowtie2-build GRCh38.primary_assembly.genome.fa.gz GRCh38_index.",
      "Align trimmed pairs; --un-conc-gz writes unmapped (microbial) reads.",
      "Trimming ≠ contamination removal. Host removal is required for HUMAnN and assembly.",
      "MetaPhlAn uses microbial markers only — human reads don't match, but removal still helps downstream.",
    ],
    commands: [
      "bowtie2 --very-sensitive -p 8 -x $PROJECT/dbs/human/GRCh38/GRCh38_index \\",
      "  -1 \"$r1\" -2 \"$r2\" \\",
      "  --un-conc-gz $PROJECT/host_removed/$PRJ/healthy/${sample}_nohost_R%.fastq.gz \\",
      "  -S /dev/null 2> $PROJECT/logs/${sample}_bowtie2.log",
    ],
  },
  {
    id: "metaphlan",
    title: "MetaPhlAn Taxonomic Profiling",
    slug: "metaphlan-profiling",
    description: "Marker-gene taxonomy with CHOCOPhlAn vJan2025.",
    content: [
      "MetaPhlAn infers taxonomy from unique clade-specific marker genes — faster than full-genome mapping.",
      "Database: mpa_vJan25_CHOCOPhlAnSGB_202503 (~33 GB). Install with metaphlan --install.",
      "Input: host-removed paired FASTQs as \"r1\",\"r2\" with --input_type fastq.",
      "Outputs per sample: ${sample}_profile.txt and ${sample}_map.bowtie2.bz2.",
      "Merge tables: merge_metaphlan_tables.py → merged_healthy_metaphlan.tsv for visualization.",
    ],
    commands: [
      "metaphlan \"$r1\",\"$r2\" --input_type fastq --db_dir $PROJECT/dbs/metaphlan \\",
      "  -x mpa_vJan25_CHOCOPhlAnSGB_202503 -o ${sample}_profile.txt",
    ],
  },
  {
    id: "humann",
    title: "HUMAnN Functional Profiling",
    slug: "humann-profiling",
    description: "Pathways and gene families with UniRef50.",
    content: [
      "HUMAnN runs taxonomic prescreen (MetaPhlAn), nucleotide search (ChocoPhlAn/Bowtie2), and protein search (DIAMOND/UniRef).",
      "With external MetaPhlAn, use --bypass-prescreen --bypass-nucleotide-search for protein-only mode (~15 hours on large samples).",
      "Key outputs: genefamilies.tsv (16.1 MB), pathabundance.tsv (49.6 KB), pathcoverage.tsv (48.6 KB).",
      "Normalize with humann_renorm_table --units cpm; regroup with humann_regroup_table --groups uniref50_rxn.",
      "Protein-only mode: valid community-level taxa ↔ pathway correlation; no species-resolved gene attribution.",
      "ChocoPhlAn = nucleotide DB (Bowtie2); UniRef50 = protein DB (DIAMOND). Download via humann_databases or manual wget.",
    ],
    commands: [
      "humann --input combined_nohost.fastq.gz --output results/section3/humann/healthy \\",
      "  --threads 4 --bypass-prescreen --bypass-nucleotide-search",
      "humann_renorm_table --input *_genefamilies.tsv --output *_cpm.tsv --units cpm",
      "humann_regroup_table --input healthy_genefamilies_cpm.tsv --groups uniref50_rxn --output healthy_ko.tsv",
    ],
  },
  {
    id: "micromamba",
    title: "micromamba Environments",
    slug: "micromamba-setup",
    description: "Fast conda-compatible package manager for scientific computing.",
    content: [
      "micromamba is used instead of conda for faster installs and smaller footprints.",
      "Install: curl micromamba binary to ~/.local/bin and run eval \"$(micromamba shell hook -s bash)\".",
      "Create isolated envs per stage: qc-env, metaphlan-env, hostrm-env, humann-env.",
      "Activate with: micromamba activate $HOME/metapipeline/envs/qc-env",
      "Pin Python versions per tool — HUMAnN env uses python=3.9; QC env uses python=3.10.",
    ],
    commands: [
      'curl -L https://micromamba.snakepit.net/api/micromamba/linux-64/latest | tar -xvj bin/micromamba',
      'eval "$(micromamba shell hook -s bash)"',
      'micromamba create -y -p "$HOME/metapipeline/envs/qc-env" -c conda-forge -c bioconda python=3.10 fastqc fastp multiqc',
    ],
  },
  {
    id: "ncbi-navigation",
    title: "NCBI / ENA Navigation",
    slug: "ncbi-ena-navigation",
    description: "Finding studies, metadata, and FASTQ download paths.",
    content: [
      "Search NCBI with keywords (T2D, obesity, IBD) and note the BioProject ID (e.g. PRJNA801448).",
      "Hierarchy: Study (SRP) → Sample (SRS) → Experiment (SRX) → Run (SRR).",
      "Click Project Data → SRA Experiments → select a run → All runs → Download → Metadata for full Excel/TSV.",
      "ENA path rule: SRR6303066 → vol1/fastq/SRR630/006/SRR6303066/ (last 3 digits as subfolder).",
      "Old SRR (≤6 digits): vol1/fastq/SRR123/SRR123456/. Use wget -c or aria2c -x 16 for faster downloads.",
      "Split metadata TSV into healthy/disease cohorts before bulk wget with cut -f3 | sed 's/;/\\n/g'.",
    ],
    commands: [
      'wget "https://www.ebi.ac.uk/ena/portal/api/filereport?accession=PRJNA801448&result=read_run&fields=run_accession,library_layout,fastq_ftp&format=tsv" -O PRJNA801448.tsv',
      'aria2c -x 16 -s 16 -k 1M "https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_1.fastq.gz"',
    ],
  },
  {
    id: "downstream",
    title: "Downstream Analysis & Visualization",
    slug: "downstream-analysis",
    description: "Barplots, diversity, PCA, and publication figures.",
    content: [
      "MetaPhlAn outputs support barplots per condition, combined comparison plots, species heatmaps, and PCA ordination.",
      "Organize deliverables: results/section0 (QC), section2 (MetaPhlAn), section3 (HUMAnN).",
      "R stack: phyloseq, ggplot2, vegan, pheatmap, tidyverse for taxonomic and pathway visualization.",
      "Correlate genus-level MetaPhlAn enrichment with HUMAnN pathway abundance at community level.",
      "Optional extensions: MAG binning (MEGAHIT, MetaBAT2, CheckM), AMR (RGI, VFDB), strain profiling (inStrain).",
    ],
  },
];
