import type { SystemRequirementTier, LearningPath, Tool, LearnSection } from "@/types";
import { siteConfig } from "@/data/site";

export const keyInsights = {
  studyId: siteConfig.studyExample,
  healthyRun: siteConfig.sampleIds.healthy,
  diseaseRun: siteConfig.sampleIds.disease,
  /**
   * Observed values from the worked example. Each carries its interpretation —
   * a number without one is decoration.
   */
  stats: [
    {
      label: "Host alignment, healthy",
      value: "0.08%",
      reading:
        "Typical for stool. Almost all sequenced DNA is microbial, so depletion costs little depth.",
    },
    {
      label: "Host alignment, disease",
      value: "4.73%",
      reading:
        "Roughly 60× higher, but still low in absolute terms. Consistent with mucosal shedding, not a QC failure.",
    },
    {
      label: "CHOCOPhlAn SGB release",
      value: "~33 GB",
      reading:
        "mpa_vJan25. Profiles from different releases are not comparable and must not be merged.",
    },
    {
      label: "HUMAnN translated search",
      value: "~15 h",
      reading:
        "Protein-only mode routes every read to DIAMOND, so bypassing nucleotide search costs time rather than saving it.",
    },
  ],
};

export const navLinks = [
  { href: "/learn", label: "Learn" },
  { href: "/workflow", label: "Workflow" },
  { href: "/tools", label: "Tools" },
  { href: "/methods", label: "Methods" },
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
      "Out of memory: reduce threads with -t or split large files",
      "Missing Java: FastQC requires Java 11+",
      "Empty output dir: create -o directory first",
    ],
    references: [
      { title: "FastQC GitHub", url: "https://github.com/s-andrews/FastQC" },
      { title: "FastQC Project", url: "https://www.bioinformatics.babraham.ac.uk/projects/fastqc/" },
    ],
    category: "qc",
    version: "0.12.1",
    citations: ["fastqc", "bestpractice"],
    parameters: [
      {
        flag: "-t",
        value: "4",
        rationale:
          "One thread per input file. FastQC allocates ~250 MB of heap per thread, so raising this on a memory-limited machine causes a Java OOM rather than a speed-up.",
      },
      {
        flag: "-o",
        value: "output dir",
        rationale:
          "FastQC will not create the directory. Run mkdir -p first or the job exits immediately.",
      },
      {
        flag: "--noextract",
        rationale:
          "Keeps only the zip archive. Useful when running hundreds of samples, since MultiQC reads the zip directly.",
      },
    ],
    caveats: [
      "FastQC modules are calibrated for whole-genome resequencing. Metagenomes routinely fail 'Per sequence GC content' and 'Sequence duplication levels' for biological reasons: mixed-GC communities and genuinely abundant organisms, not technical ones.",
      "A red flag in FastQC is a prompt to look, never an instruction to discard the sample.",
    ],
    alternatives: [
      {
        name: "seqkit stats",
        when: "You only need read counts, length distribution, and total bases, far faster than a full FastQC pass.",
      },
      {
        name: "fastp report",
        when: "fastp already emits before/after QC in one pass, which can replace the raw and trimmed FastQC runs.",
      },
    ],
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
      "Paired-end mismatch: verify _1/_2 naming",
      "Low retention: tune -q and -l quality thresholds",
    ],
    references: [{ title: "fastp GitHub", url: "https://github.com/OpenGene/fastp" }],
    category: "qc",
    version: "1.0.1",
    citations: ["fastp", "fastp2"],
    parameters: [
      {
        flag: "--detect_adapter_for_pe",
        rationale:
          "Infers the adapter sequence from overlapping read pairs instead of assuming TruSeq. Worth setting explicitly: for paired-end input fastp otherwise relies on per-read overlap analysis alone.",
      },
      {
        flag: "-q / -u",
        value: "15 / 40",
        rationale:
          "Default quality floor: a base below Q15 is unqualified, and a read is dropped once more than 40% of its bases are. Adequate for modern Illumina chemistry.",
        sensitive: true,
      },
      {
        flag: "-l",
        value: "15",
        rationale:
          "Minimum retained length. Very short reads map ambiguously and inflate false positives in marker-based profiling; raising this to 50 is common for metagenomics.",
        sensitive: true,
      },
      {
        flag: "-w",
        value: "4",
        rationale:
          "Worker threads. fastp is I/O bound past ~8 threads on spinning disks, so more rarely helps.",
      },
      {
        flag: "--cut_front / --cut_tail",
        rationale:
          "Sliding-window quality trimming. Off by default and best left off unless FastQC shows a genuine quality collapse. Aggressive trimming shortens reads and biases which taxa still map.",
        sensitive: true,
      },
    ],
    caveats: [
      "Trimming is not decontamination. fastp removes adapters and poor-quality bases; it does nothing about host DNA, reagent contaminants, or index hopping.",
      "Over-trimming is a real risk in metagenomics: shorter reads map to fewer marker genes, which systematically depresses the detection of low-abundance taxa.",
    ],
    alternatives: [
      {
        name: "Trimmomatic",
        when: "You need to reproduce an older published pipeline that specified it.",
      },
      {
        name: "bbduk (BBTools)",
        when: "You want k-mer based contaminant removal (PhiX, spike-ins) in the same pass as trimming.",
      },
    ],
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
      "Index not built: run bowtie2-build first",
      "Wrong reference path: verify GRCh38_index prefix",
      "Disk space: host_removed files are large",
    ],
    references: [
      { title: "Bowtie2", url: "https://github.com/BenLangmead/bowtie2" },
      { title: "GENCODE GRCh38", url: "https://www.gencodegenes.org/human/" },
    ],
    category: "host-removal",
    version: "2.5.4",
    citations: ["bowtie2", "gencode", "hostdepletion"],
    parameters: [
      {
        flag: "--very-sensitive",
        value: "-D 20 -R 3 -N 0 -L 20 -i S,1,0.50",
        rationale:
          "Maximises the chance of catching a human read. A missed host read is worse than a slow alignment: it survives into profiling and can be misassigned to a microbial clade.",
        sensitive: true,
      },
      {
        flag: "--un-conc-gz",
        value: "..._nohost_R%.fastq.gz",
        rationale:
          "Writes pairs where neither mate aligned concordantly: the microbial fraction. The % is replaced by 1 and 2, so one flag produces both output files.",
        sensitive: true,
      },
      {
        flag: "-S",
        value: "/dev/null",
        rationale:
          "Discards the SAM stream. Keeping the alignments for a deep human-associated sample can cost hundreds of gigabytes for output nothing downstream reads.",
      },
      {
        flag: "-p",
        value: "8",
        rationale:
          "Alignment threads. Scales close to linearly; the index must fit in RAM (~4 GB for GRCh38).",
      },
      {
        flag: "2>",
        value: "logs/*.log",
        rationale:
          "Bowtie2 writes its alignment summary to stderr. That summary is your host-contamination measurement: capture it or you lose the number.",
      },
    ],
    caveats: [
      "The GENCODE primary assembly omits ALT contigs and decoy sequences. Reads from those regions fail to align and are retained as 'microbial'. The GRCh38 no-alt analysis set, or T2T-CHM13, depletes host more completely.",
      "Host depletion is often a data-sharing requirement, not merely an optimisation: many IRB approvals and controlled-access policies require human reads be removed before deposition.",
      "Removing host reads changes the denominator. Report both pre- and post-depletion depth so relative abundances remain interpretable.",
    ],
    alternatives: [
      {
        name: "Bowtie2 vs BWA-MEM",
        when: "BWA-MEM is faster for long or high-identity reads; Bowtie2's --un-conc-gz makes paired-end depletion a one-liner, which is why it is used here.",
      },
      {
        name: "Kraken2 host filter",
        when: "You want depletion against many host genomes at once and can afford the memory for the index.",
      },
      {
        name: "hostile",
        when: "You want a maintained, single-command wrapper that handles index download and paired output for you.",
      },
    ],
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
      "No modules found: ensure FastQC/fastp outputs exist in search path",
      "Use -m fastqc,fastp to limit modules",
    ],
    references: [{ title: "MultiQC GitHub", url: "https://github.com/MultiQC/MultiQC" }],
    category: "reporting",
    version: "1.32",
    citations: ["multiqc"],
    parameters: [
      {
        flag: "-m",
        value: "fastqc,fastp",
        rationale:
          "Restricts parsing to the modules you actually ran. On a large project directory this turns a multi-minute scan into seconds.",
      },
      {
        flag: "-d --dirs-depth",
        value: "2",
        rationale:
          "Prefixes sample names with parent directory names. Without it, raw / trimmed / host-removed FastQC runs of the same sample collide into one indistinguishable row.",
        sensitive: true,
      },
      {
        flag: "--interactive",
        rationale:
          "Forces plotly plots even above the sample-count threshold where MultiQC switches to flat images.",
      },
    ],
    caveats: [
      "MultiQC infers sample identity from filenames. Inconsistent naming across pipeline stages silently produces duplicate or merged rows. This is the single most common cause of a confusing report.",
      "multiqc_data/*.txt files are the machine-readable version of every plot. Use those for figures rather than screenshotting the HTML.",
    ],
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
      "Database not installed: metaphlan --install",
      "Low mapping: check read quality and host removal",
    ],
    references: [
      { title: "MetaPhlAn 4", url: "https://github.com/biobakery/MetaPhlAn" },
    ],
    category: "profiling",
    version: "4.2.4",
    citations: ["metaphlan4", "cami2", "sun2021bench"],
    parameters: [
      {
        flag: "-x",
        value: "mpa_vJan25_CHOCOPhlAnSGB_202503",
        rationale:
          "Pins the marker database release. This is the single most important reproducibility parameter in the pipeline: the same reads against a different release give different clade names and different abundances.",
        sensitive: true,
      },
      {
        flag: "--input_type",
        value: "fastq",
        rationale:
          "Paired files are passed as one comma-separated argument. MetaPhlAn treats them as a single read pool; it does not use pairing information.",
      },
      {
        flag: "--unclassified_estimation",
        rationale:
          "Reports the fraction of the community with no marker match. Without it, abundances are renormalised over detected clades only and the profile silently overstates what was actually identified.",
        sensitive: true,
      },
      {
        flag: "-t",
        value: "rel_ab_w_read_stats",
        rationale:
          "Adds estimated read counts alongside relative abundance. Some downstream methods expect counts; the default rel_ab gives percentages only.",
        sensitive: true,
      },
      {
        flag: "--bowtie2out",
        rationale:
          "Caches the read-to-marker alignment. Re-running with different -t output types then takes seconds instead of repeating the whole mapping.",
      },
      {
        flag: "--nproc",
        value: "8",
        rationale: "Threads passed through to the underlying Bowtie2 mapping.",
      },
    ],
    caveats: [
      "MetaPhlAn estimates the relative abundance of cells, not of reads. Its output is therefore not directly comparable to k-mer classifiers such as Kraken2, which report read proportions.",
      "Organisms absent from CHOCOPhlAn cannot be reported. They land in the unclassified fraction rather than appearing as novel. This is a systematic blind spot in under-characterised environments.",
      "Marker-based alpha diversity is bounded by the database. Never compare diversity values across profilers or across database releases.",
    ],
    alternatives: [
      {
        name: "Kraken2 + Bracken",
        when: "You need every read classified, including viruses and eukaryotes, and can supply the RAM for a large index.",
      },
      {
        name: "mOTUs3",
        when: "You want marker-gene profiling that includes uncharacterised lineages via metagenomic OTUs.",
      },
      {
        name: "Sylph / Salmon-based profilers",
        when: "You need very fast genome-resolved abundance estimates across large sample collections.",
      },
    ],
  },
  {
    id: "humann",
    name: "HUMAnN 3",
    shortDescription: "Pathway and gene family quantification via UniRef50.",
    description:
      "Functional profiling with ChocoPhlAn (nucleotide) and UniRef50 (DIAMOND). Bypass prescreen/nucleotide search when MetaPhlAn run externally.",
    whyUse:
      "Links community function to pathways. Outputs genefamilies.tsv, pathabundance.tsv, pathcoverage.tsv: normalize with humann_renorm_table.",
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
      "Database paths: humann_config --print",
      "Long runtime: use bypass flags after external MetaPhlAn",
      "Insufficient depth: recommend >5M reads",
    ],
    references: [
      { title: "HUMAnN 3 GitHub", url: "https://github.com/biobakery/humann" },
      { title: "HUMAnN Documentation", url: "https://huttenhower.sph.harvard.edu/humann/" },
    ],
    category: "profiling",
    version: "3.9",
    citations: ["biobakery3", "diamond", "uniref", "metacyc"],
    parameters: [
      {
        flag: "--taxonomic-profile",
        value: "*_profile.txt",
        rationale:
          "Reuses an existing MetaPhlAn profile instead of re-running the prescreen. This is the right way to skip duplicated work while keeping species stratification intact.",
        sensitive: true,
      },
      {
        flag: "--bypass-nucleotide-search",
        rationale:
          "Skips the ChocoPhlAn pangenome step, avoiding a ~16 GB download. The cost is real: species-stratified output is lost, and every read is pushed to translated search, which usually increases wall-clock time.",
        sensitive: true,
      },
      {
        flag: "--protein-database",
        value: "uniref50 | uniref90",
        rationale:
          "UniRef90 is the HUMAnN default and gives finer functional resolution for well-characterised communities such as human gut. UniRef50 clusters more aggressively: more sensitive, but coarser annotation.",
        sensitive: true,
      },
      {
        flag: "--threads",
        value: "4 to 8",
        rationale:
          "Passed to DIAMOND and Bowtie2. Translated search is the bottleneck; memory, not cores, is usually the binding constraint.",
      },
      {
        flag: "--remove-temp-output",
        rationale:
          "Temporary DIAMOND and Bowtie2 files can exceed the size of the input FASTQ several times over. Keep them only while debugging.",
      },
    ],
    caveats: [
      "Gene family abundances are reported in RPK, reads per kilobase, which scales with library size. Comparing raw RPK across samples compares sequencing depth, not biology. Normalise with humann_renorm_table first.",
      "A high unaligned fraction (over half the reads here) is common and means functional coverage is partial. Report it rather than presenting pathway abundances as complete.",
      "Pathway abundance is defined against MetaCyc and inferred from gene family presence. It is a statement about genomic potential, not about expressed or active metabolism.",
      "Concatenating samples before running HUMAnN destroys within-group variance and makes statistical testing impossible. Run per sample and join with humann_join_tables.",
    ],
    alternatives: [
      {
        name: "eggNOG-mapper",
        when: "You are annotating assembled contigs or MAGs rather than profiling reads.",
      },
      {
        name: "Woltka",
        when: "You want functional profiles derived from whole-genome alignments with flexible ontology mapping.",
      },
    ],
  },
];

export const learnSections: LearnSection[] = [
  {
    id: "metagenomics",
    title: "What is Metagenomics?",
    slug: "what-is-metagenomics",
    description: "Shotgun vs amplicon: who is there and what they can do.",
    content: [
      "Metagenomics studies genetic material recovered directly from environmental samples without culturing.",
      "Amplicon sequencing (e.g. 16S) targets one gene. It is cheaper and answers 'who is there?'",
      "Shotgun metagenomics sequences all DNA and answers who is there, which genes are present, and what functions they encode.",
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
      "Never mix raw and processed files: maintain tree structure from day one.",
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
      "Read depth determines sensitivity: deeper sequencing reveals rare taxa and functions.",
    ],
  },
  {
    id: "fastq",
    title: "FASTQ Files",
    slug: "fastq-files",
    description: "Naming conventions and paired-end structure.",
    content: [
      "FASTQ has four lines per read: header, sequence, separator, quality scores.",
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
      "Variables: set PROJECT=~/metagenomics and PRJ=PRJNA801448 before each session.",
      "Loops: for r1 in *_1.fastq.gz; do ... done is the standard pattern for per-sample processing.",
      "Switch environments between pipeline stages with conda activate $PROJECT/envs/qc-env.",
      "Redirect logs: 2> $PROJECT/logs/fastqc_raw.err",
    ],
  },
  {
    id: "qc",
    title: "Quality Control Pipeline",
    slug: "quality-control",
    description: "FastQC → fastp → FastQC → host removal → FastQC → MultiQC.",
    content: [
      "Stage 1: FastQC on RAW reads to assess adapters, quality, GC, duplication.",
      "Stage 2: fastp trimming, which outputs trimmed FASTQ + per-sample HTML/JSON.",
      "Stage 3: FastQC on TRIMMED reads to confirm quality improvement.",
      "Stage 4: Bowtie2 host removal against GRCh38 to retain unmapped microbial reads.",
      "Stage 5: FastQC on HOST-REMOVED reads as the final QC before profiling.",
      "Stage 6: MultiQC aggregates all reports into multiqc_report.html.",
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
      "MetaPhlAn uses microbial markers only: human reads don't match, but removal still helps downstream.",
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
      "MetaPhlAn infers taxonomy from unique clade-specific marker genes, faster than full-genome mapping.",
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
      "Pin Python versions per tool: HUMAnN env uses python=3.9; QC env uses python=3.10.",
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
