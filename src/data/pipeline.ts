import type { WorkflowStep } from "@/types";

export const fullPipelineSteps: WorkflowStep[] = [
  {
    id: "micromamba-setup",
    name: "micromamba Setup",
    stage: "Setup",
    shortDescription: "Install environment manager",
    description:
      "micromamba provides fast, conda-compatible environment management. Install once, then create isolated envs for each pipeline stage (qc-env, metaphlan-env, hostrm-env, humann-env).",
    commands: [
      'curl -L https://micromamba.snakepit.net/api/micromamba/linux-64/latest | tar -xvj bin/micromamba',
      "mkdir -p ~/.local/bin && mv bin/micromamba ~/.local/bin/",
      'eval "$(micromamba shell hook -s bash)"',
      'micromamba create -y -p "$HOME/metapipeline/envs/qc-env" -c conda-forge -c bioconda python=3.10 fastqc fastp multiqc',
      'micromamba create -y -p "$HOME/metapipeline/envs/metaphlan-env" -c conda-forge -c bioconda metaphlan bowtie2',
    ],
    notes: [
      "micromamba 2.4.0 used in production pipeline.",
      "qc-env versions: FastQC v0.12.1, fastp 1.0.1, MultiQC 1.32.",
      "Add sra-tools to qc-env for fasterq-dump if needed: micromamba install -p $ENV -c bioconda sra-tools",
    ],
  },
  {
    id: "data-acquisition",
    name: "Data Acquisition",
    stage: "Setup",
    shortDescription: "NCBI / ENA download",
    description:
      "Shotgun metagenomic studies are accessed via NCBI BioProject. Search with disease keywords (T2D, obesity, IBD), note the BioProject ID (e.g. PRJNA801448), then download paired FASTQ files from ENA. Each sample has forward (_1) and reverse (_2) reads.",
    environment: "sra-env (optional) or wget",
    commands: [
      "wget -c https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_1.fastq.gz",
      "wget -c https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_2.fastq.gz",
      'aria2c -x 16 -s 16 -k 1M "https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR630/006/SRR6303066/SRR6303066_1.fastq.gz"',
      'wget "https://www.ebi.ac.uk/ena/portal/api/filereport?accession=PRJNA801448&result=read_run&fields=run_accession,library_layout,fastq_ftp&format=tsv" -O PRJNA801448.tsv',
      "mv SRR6303066_1.fastq.gz healthy_R1.fastq.gz",
      "mv SRR6303059_1.fastq.gz disease_R1.fastq.gz",
    ],
    inputFiles: ["SRR6303066_1.fastq.gz", "SRR6303066_2.fastq.gz"],
    outputs: ["raw/PRJNAxxxx/healthy/*.fastq.gz", "raw/PRJNAxxxx/disease/*.fastq.gz"],
    fileTree: [
      "Study (SRP) → Sample (SRS) → Experiment (SRX) → Run (SRR)",
      "SRR ≤6 digits: vol1/fastq/SRR123/SRR123456/",
      "SRR 7+ digits: vol1/fastq/SRR630/006/SRR6303066/",
    ],
    notes: [
      "Maintain a clean directory structure from day one. Messy folders become painful at scale.",
      "ENA path rule: SRR6303066 → SRR630/006/SRR6303066/",
      "wget -c continues interrupted downloads; aria2c -x 16 gives ~11 MiB/s parallel downloads.",
      "Healthy: SRR6303066 (~520M + 528M). Disease: SRR6303059 (~28M + 29M per pair).",
    ],
    rationale:
      "Public archives are the reproducibility substrate of the field: an accession lets anyone recover your exact input. Record the accession, the retrieval date, and the checksum. The archive can be updated, and 'downloaded from ENA' is not a reproducible statement on its own.",
    checkpoints: [
      "Every FASTQ matches the MD5 published in the ENA fastq_md5 field.",
      "Read counts in the run manifest match what the file actually contains.",
      "Both _1 and _2 exist for every run; a missing mate breaks every downstream step.",
    ],
    caveats: [
      "The two runs in this example differ ~18× in file size (≈520 MB vs ≈28 MB per mate). Depth that unequal is itself a confounder: differences in detected richness between them are expected on technical grounds alone.",
      "SRA-submitted metadata is often incomplete or wrong. Verify library layout and instrument against the publication rather than trusting the TSV.",
    ],
    citations: ["quince2017", "shallow"],
  },
  {
    id: "directory-setup",
    name: "Directory Structure",
    stage: "Setup",
    shortDescription: "Organize project layout",
    description:
      "A reproducible metagenomics project separates raw data, intermediate files, databases, environments, logs, and final results. Split by BioProject and condition (healthy vs disease) for multi-sample studies.",
    commands: [
      "PROJECT=~/metagenomics",
      "PRJ=PRJNA801448",
      "mkdir -p $PROJECT/{raw,trimmed,host_removed,fastqc,multiqc,metaphlan,humann,assembly,mags,annotations,results}",
      "mkdir -p $PROJECT/{dbs,envs,scripts,logs}",
      "for d in raw trimmed host_removed fastqc metaphlan humann assembly mags annotations results; do",
      "  mkdir -p $PROJECT/$d/$PRJ/{healthy,disease}",
      "done",
      "mkdir -p $PROJECT/metadata/$PRJ",
    ],
    fileTree: [
      "metagenomics/",
      "├── raw/PRJNAxxxx/{healthy,disease}/",
      "├── trimmed/PRJNAxxxx/{healthy,disease}/",
      "├── host_removed/PRJNAxxxx/{healthy,disease}/",
      "├── fastqc/PRJNAxxxx/{healthy,disease}/",
      "├── multiqc/",
      "├── metaphlan/PRJNAxxxx/{healthy,disease}/",
      "├── humann/PRJNAxxxx/{healthy,disease}/",
      "├── dbs/{human/GRCh38,metaphlan,humann}/",
      "├── envs/{sra-env,qc-env,hostrm-env,metaphlan-env,humann-env}/",
      "├── logs/",
      "└── results/",
    ],
    notes: [
      "Use micromamba or conda for isolated tool environments.",
      "qc-env: fastqc, fastp, multiqc | hostrm-env: bowtie2, samtools, bwa, pigz",
    ],
  },
  {
    id: "fastqc-raw",
    name: "FastQC (Raw Reads)",
    stage: "Quality Control",
    shortDescription: "Initial quality assessment",
    description:
      "Before any trimming, assess raw paired-end reads for per-base quality scores, adapter contamination, GC bias, duplication levels, and overrepresented sequences. This tells you whether trimming and host removal will be necessary.",
    environment: "qc-env",
    tool: "FastQC v0.12.1",
    commands: [
      "conda activate $PROJECT/envs/qc-env",
      "fastqc -t 4 $PROJECT/raw/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "fastqc -t 4 $PROJECT/raw/$PRJ/disease/*.fastq.gz -o $PROJECT/fastqc/$PRJ/disease",
    ],
    inputFiles: [
      "raw/PRJNAxxxx/healthy/S01_1.fastq.gz",
      "raw/PRJNAxxxx/healthy/S01_2.fastq.gz",
    ],
    outputs: [
      "fastqc/PRJNAxxxx/healthy/S01_1_fastqc.html",
      "fastqc/PRJNAxxxx/healthy/S01_1_fastqc.zip",
      "fastqc/PRJNAxxxx/healthy/S01_2_fastqc.html",
      "fastqc/PRJNAxxxx/healthy/S01_2_fastqc.zip",
    ],
    fileTree: [
      "fastqc/PRJNAxxxx/healthy/",
      "├── S01_1_fastqc.html",
      "├── S01_1_fastqc.zip",
      "├── S01_2_fastqc.html",
      "├── S01_2_fastqc.zip",
      "│ … (S02 → S10, same pattern)",
      "└── S10_2_fastqc.zip",
    ],
    interpretOutput:
      "Open HTML reports in a browser. Check per-base sequence quality (aim Q30+), adapter content module, and sequence duplication. Red/orange flags indicate trimming needed.",
    notes: [
      "FastQC on raw reads is always the first QC step in the pipeline.",
      "Use -t 4 for 4 threads; redirect stderr to logs/fastqc_raw.err for debugging.",
    ],
    rationale:
      "Establishes the baseline every later stage is measured against. Without a raw-read report you cannot show that trimming improved anything, and you cannot distinguish a library that arrived damaged from one your pipeline damaged.",
    checkpoints: [
      "Median per-base quality stays at or above Q30 through the read body.",
      "Adapter content is either absent or clearly localised to read ends.",
      "Read counts match the archive manifest.",
    ],
    caveats: [
      "FastQC thresholds were designed for single-genome resequencing. Metagenomes routinely fail 'Per sequence GC content' and 'Sequence duplication levels' because the sample genuinely contains many genomes at different GC contents and abundances. These are not defects.",
      "Treat a red module as a prompt to investigate, never as grounds to discard a sample.",
    ],
    citations: ["fastqc", "bestpractice"],
    runtime: "≈2 to 5 min per paired sample at 4 threads (10 M read pairs).",
  },
  {
    id: "fastp",
    name: "fastp Trimming",
    stage: "Preprocessing",
    shortDescription: "Adapter trim & quality filter",
    description:
      "fastp trims low-quality bases and removes adapters in one pass. It auto-detects adapters for paired-end data and generates per-sample HTML/JSON QC reports showing read retention and quality improvement.",
    environment: "qc-env",
    tool: "fastp v1.0.1",
    commands: [
      "cd $PROJECT/raw/$PRJ/healthy",
      "for r1 in *_1.fastq.gz; do",
      "  r2=\"${r1/_1.fastq.gz/_2.fastq.gz}\"",
      "  sample=$(basename \"$r1\" _1.fastq.gz)",
      "  fastp -i \"$r1\" -I \"$r2\" \\",
      "    -o $PROJECT/trimmed/$PRJ/healthy/${sample}_R1.trim.fastq.gz \\",
      "    -O $PROJECT/trimmed/$PRJ/healthy/${sample}_R2.trim.fastq.gz \\",
      "    -h $PROJECT/fastqc/$PRJ/healthy/${sample}_fastp.html \\",
      "    -j $PROJECT/fastqc/$PRJ/healthy/${sample}_fastp.json \\",
      "    -w 4",
      "done",
    ],
    inputFiles: [
      "raw/PRJNAxxxx/healthy/S03_1.fastq.gz",
      "raw/PRJNAxxxx/healthy/S03_2.fastq.gz",
    ],
    outputs: [
      "trimmed/PRJNAxxxx/healthy/S03_R1.trim.fastq.gz",
      "trimmed/PRJNAxxxx/healthy/S03_R2.trim.fastq.gz",
      "fastqc/PRJNAxxxx/healthy/S03_fastp.html",
      "fastqc/PRJNAxxxx/healthy/S03_fastp.json",
    ],
    fileTree: [
      "trimmed/PRJNAxxxx/healthy/",
      "├── S01_R1.trim.fastq.gz",
      "├── S01_R2.trim.fastq.gz",
      "│ … (S02 → S10)",
      "└── S10_R2.trim.fastq.gz",
    ],
    interpretOutput:
      "Check fastp HTML: read retention rate (target >80%), Q-score improvement after filtering, and adapter removal stats. JSON files feed into MultiQC.",
    notes: [
      "Trimming removes noise but is NOT the same as host contamination removal.",
      "Output naming: ${sample}_R1.trim.fastq.gz keeps pairs identifiable.",
    ],
    rationale:
      "Adapter read-through and low-quality tails create spurious alignments. In marker-gene profiling those become false taxonomic assignments, so trimming is a correctness step rather than a cosmetic one.",
    parameters: [
      {
        flag: "--detect_adapter_for_pe",
        rationale:
          "Infers adapters from read-pair overlap rather than assuming a TruSeq library. Set it explicitly so the behaviour is recorded in your command history.",
      },
      {
        flag: "-l",
        value: "15 (default)",
        rationale:
          "Minimum retained length. Short reads map ambiguously; many metagenomics protocols raise this to 50.",
        sensitive: true,
      },
      {
        flag: "-w",
        value: "4",
        rationale:
          "Worker threads. fastp becomes I/O bound past roughly 8, so higher values rarely pay off.",
      },
    ],
    checkpoints: [
      "Read retention above 80% of input pairs (fastp JSON → filtering_result).",
      "Adapter content below 1% in the post-trim FastQC report.",
      "Both mates retained in equal numbers: unequal counts mean the pairing broke.",
    ],
    caveats: [
      "Aggressive quality trimming shortens reads, and shorter reads match fewer marker genes. The effect is not uniform across taxa, so over-trimming biases community composition rather than simply losing data.",
      "Apply identical trimming settings to every sample in a study. Per-sample tuning introduces a technical difference that tracks whatever you tuned against.",
    ],
    citations: ["fastp", "fastp2"],
    runtime: "≈3 to 8 min per paired sample at 4 threads.",
  },
  {
    id: "fastqc-trimmed",
    name: "FastQC (Trimmed)",
    stage: "Quality Control",
    shortDescription: "Post-trim validation",
    description:
      "Re-run FastQC on trimmed reads to confirm quality improvement. Compare before/after reports: you should see better per-base quality and reduced adapter signal.",
    environment: "qc-env",
    tool: "FastQC",
    commands: [
      "fastqc -t 4 $PROJECT/trimmed/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "fastqc -t 4 $PROJECT/trimmed/$PRJ/disease/*.fastq.gz -o $PROJECT/fastqc/$PRJ/disease",
    ],
    outputs: [
      "fastqc/PRJNAxxxx/healthy/S01_R1.trim_fastqc.html",
      "fastqc/PRJNAxxxx/healthy/S01_R1.trim_fastqc.zip",
      "fastqc/PRJNAxxxx/healthy/healthy_R1.trim_fastqc.html",
    ],
    interpretOutput:
      "Trimmed reports should show improved quality scores vs raw. Files named *_trim_fastqc.html or *.trim_fastqc.html depending on input filename.",
  },
  {
    id: "host-removal",
    name: "Host Removal (GRCh38)",
    stage: "Preprocessing",
    shortDescription: "Remove human DNA reads",
    description:
      "Human shotgun samples contain host DNA. For functional profiling (HUMAnN), assembly, and binning, remove human reads by aligning trimmed pairs to the GRCh38 reference with Bowtie2. Unmapped reads (--un-conc-gz) are microbial.",
    environment: "hostrm-env",
    tool: "Bowtie2 + GRCh38 (GENCODE release 43)",
    commands: [
      "conda create -p $PROJECT/envs/hostrm-env -c conda-forge -c bioconda bowtie2 samtools bwa pigz",
      "mkdir -p $PROJECT/dbs/human/GRCh38",
      "wget -c https://ftp.ebi.ac.uk/pub/databases/gencode/Gencode_human/release_43/GRCh38.primary_assembly.genome.fa.gz",
      "bowtie2-build GRCh38.primary_assembly.genome.fa.gz GRCh38_index",
      "bowtie2 --very-sensitive -p 8 \\",
      "  -x $PROJECT/dbs/human/GRCh38/GRCh38_index \\",
      "  -1 \"$r1\" -2 \"$r2\" \\",
      "  --un-conc-gz $PROJECT/host_removed/$PRJ/healthy/${sample}_nohost_R%.fastq.gz \\",
      "  -S /dev/null \\",
      "  2> $PROJECT/logs/${sample}_bowtie2.log",
    ],
    inputFiles: [
      "trimmed/PRJNAxxxx/healthy/S03_R1.trim.fastq.gz",
      "trimmed/PRJNAxxxx/healthy/S03_R2.trim.fastq.gz",
    ],
    outputs: [
      "host_removed/PRJNAxxxx/healthy/S03_nohost_R1.fastq.gz",
      "host_removed/PRJNAxxxx/healthy/S03_nohost_R2.fastq.gz",
      "logs/S03_bowtie2.log",
    ],
    fileTree: [
      "dbs/human/GRCh38/",
      "├── GRCh38.primary_assembly.genome.fa.gz",
      "├── GRCh38_index.1.bt2",
      "├── GRCh38_index.2.bt2",
      "├── GRCh38_index.3.bt2",
      "└── GRCh38_index.4.bt2",
      "host_removed/PRJNAxxxx/healthy/",
      "├── healthy_nohost_R1.fastq.gz",
      "└── healthy_nohost_R2.fastq.gz",
    ],
    interpretOutput:
      "Check bowtie2.log: 'overall alignment rate'. Healthy gut samples: ~0.08% human alignment. Disease samples can be higher (~4.73%). Low rate = mostly microbial reads retained.",
    notes: [
      "MetaPhlAn can ignore human reads (microbial markers only), but HUMAnN and assembly require host removal.",
      "GRCh38 from GENCODE release 43 is the standard human reference.",
      "--un-conc-gz writes unmapped pairs; -S /dev/null discards aligned SAM.",
    ],
    rationale:
      "Three separate reasons, only one of which is computational. Host reads waste compute in translated search; they can be misassigned to microbial references and inflate false positives; and removing them is frequently a condition of data deposition under human-subjects approvals.",
    parameters: [
      {
        flag: "--very-sensitive",
        value: "-D 20 -R 3 -N 0 -L 20 -i S,1,0.50",
        rationale:
          "A missed host read is costlier than a slow alignment: it survives into profiling and may be assigned to a microbial clade.",
        sensitive: true,
      },
      {
        flag: "--un-conc-gz",
        value: "..._nohost_R%.fastq.gz",
        rationale:
          "Retains pairs where neither mate aligned concordantly. The % expands to 1 and 2, so one flag writes both outputs.",
        sensitive: true,
      },
      {
        flag: "-S",
        value: "/dev/null",
        rationale:
          "Discards the SAM stream. Retaining alignments for a deep human-associated sample can cost hundreds of GB for output nothing reads.",
      },
    ],
    checkpoints: [
      "Host alignment rate is plausible for the sample type: stool typically under 5%, biopsy and saliva often 50 to 90%.",
      "Non-host depth still meets the requirement of your intended analysis: ≥1 to 2 M reads for species-level MetaPhlAn, ≥5 M for HUMAnN pathways, ≥20 M for assembly.",
      "The Bowtie2 summary was captured to a log file, not printed to a terminal and lost.",
    ],
    caveats: [
      "The GENCODE primary assembly excludes ALT contigs and decoys. Reads originating there fail to align and are retained as 'microbial'. The GRCh38 no-alt analysis set, or T2T-CHM13, depletes host more thoroughly.",
      "Depletion changes the denominator. Report pre- and post-depletion depth so downstream relative abundances stay interpretable.",
      "Observed here: 0.08% host in the healthy run against 4.73% in the disease run. Both are normal for stool; the difference is consistent with mucosal shedding and is not a QC failure.",
    ],
    citations: ["bowtie2", "gencode", "hostdepletion"],
    runtime: "≈20 to 60 min per sample at 8 threads; index build is a one-off ~1 to 2 h.",
  },
  {
    id: "fastqc-nohost",
    name: "FastQC (Host-Removed)",
    stage: "Quality Control",
    shortDescription: "QC after host depletion",
    description:
      "Validate host-removed reads before profiling. Confirms microbial read quality and that trimming + host removal did not over-filter the data.",
    environment: "qc-env",
    tool: "FastQC",
    commands: [
      "conda activate $PROJECT/envs/qc-env",
      "fastqc -t 4 $PROJECT/host_removed/$PRJ/healthy/*.fastq.gz -o $PROJECT/fastqc/$PRJ/healthy",
      "fastqc -t 4 $PROJECT/host_removed/$PRJ/disease/*.fastq.gz -o $PROJECT/fastqc/$PRJ/disease",
    ],
    outputs: [
      "fastqc/PRJNAxxxx/healthy/*_fastqc.html (host-removed reads)",
    ],
  },
  {
    id: "multiqc",
    name: "MultiQC Report",
    stage: "Quality Control",
    shortDescription: "Aggregate all QC modules",
    description:
      "MultiQC combines FastQC (raw, trimmed, host-removed) and fastp reports into one interactive HTML dashboard. Essential for comparing samples and documenting QC for publications.",
    environment: "qc-env",
    tool: "MultiQC",
    commands: [
      "multiqc $PROJECT/fastqc/$PRJ -o $PROJECT/multiqc/$PRJ",
      "multiqc $PROJECT -o $PROJECT/multiqc  # all tools in project",
    ],
    outputs: [
      "multiqc/PRJNAxxxx/multiqc_report.html",
      "multiqc/PRJNAxxxx/multiqc_data/multiqc_general_stats.txt",
      "multiqc/PRJNAxxxx/multiqc_data/fastqc-status-check-heatmap.txt",
      "multiqc/PRJNAxxxx/multiqc_data/fastp_filtered_reads_plot.txt",
    ],
    fileTree: [
      "multiqc/",
      "├── multiqc_report.html",
      "└── multiqc_data/",
      "    ├── fastqc_per_base_sequence_quality_plot.txt",
      "    ├── fastp-seq-quality-plot_Read_1_After_filtering.txt",
      "    ├── multiqc_general_stats.txt",
      "    └── fastqc-status-check-heatmap.txt",
    ],
    interpretOutput:
      "Open multiqc_report.html. Use General Statistics for cross-sample comparison. Status heatmap shows pass/warn/fail per module. Export tables for supplementary materials.",
  },
  {
    id: "metaphlan",
    name: "MetaPhlAn 4",
    stage: "Taxonomic Profiling",
    shortDescription: "Who is in the sample?",
    description:
      "MetaPhlAn profiles microbial community composition using clade-specific marker genes (CHOCOPhlAn). Benchmarked as faster and more precise than BLAST/MEGAN5 for shotgun data. Run on host-removed paired FASTQs.",
    environment: "metaphlan-env",
    tool: "MetaPhlAn 4.2.4 + Bowtie2",
    commands: [
      "conda create -p $PROJECT/envs/metaphlan-env -c conda-forge -c bioconda metaphlan bowtie2",
      "metaphlan --install --db_dir $PROJECT/dbs/metaphlan",
      "metaphlan \"$r1\",\"$r2\" --input_type fastq \\",
      "  --db_dir $PROJECT/dbs/metaphlan \\",
      "  -x mpa_vJan25_CHOCOPhlAnSGB_202503 \\",
      "  --nproc 8 \\",
      "  --mapout $PROJECT/metaphlan/$PRJ/healthy/${sample}_map.bowtie2.bz2 \\",
      "  -o $PROJECT/metaphlan/$PRJ/healthy/${sample}_profile.txt",
      "merge_metaphlan_tables.py $PROJECT/metaphlan/$PRJ/healthy/*_profile.txt \\",
      "  > $PROJECT/metaphlan/$PRJ/healthy/merged_healthy_metaphlan.tsv",
    ],
    inputFiles: [
      "host_removed/PRJNAxxxx/healthy/S03_nohost_R1.fastq.gz",
      "host_removed/PRJNAxxxx/healthy/S03_nohost_R2.fastq.gz",
    ],
    outputs: [
      "metaphlan/PRJNA801448/healthy/S01_profile.txt",
      "metaphlan/PRJNA801448/healthy/S01_map.bowtie2.bz2",
      "metaphlan/PRJNA801448/healthy/merged_healthy_metaphlan.tsv",
      "results/PRJNA801448/metaphlan/merged_healthy_metaphlan.tsv",
    ],
    fileTree: [
      "metaphlan/PRJNA801448/healthy/",
      "├── S01_profile.txt",
      "├── S01_map.bowtie2.bz2",
      "│ … (per sample)",
      "└── merged_healthy_metaphlan.tsv",
      "dbs/metaphlan/  (~33 GB CHOCOPhlAn vJan2025)",
    ],
    interpretOutput:
      "profile.txt contains relative abundances per clade, full taxonomy hierarchy, read counts, and unclassified fraction. Use merged TSV for barplots, heatmaps, PCA, and differential abundance testing.",
    notes: [
      "Database mpa_vJan25_CHOCOPhlAnSGB_202503, downloaded via metaphlan --install.",
      "CHOCOPhlAn vJan2025 database is ~33 GB; use --offline after install.",
      "MetaPhlAn ignores human reads at marker level; host removal still recommended for HUMAnN.",
    ],
    rationale:
      "Clade-specific markers make taxonomy tractable: instead of classifying every read against every genome, only reads hitting the ~1 M marker set are considered. MetaPhlAn 4 extends this to species-level genome bins (SGBs), so uncultured lineages get reported rather than silently discarded.",
    parameters: [
      {
        flag: "-x",
        value: "mpa_vJan25_CHOCOPhlAnSGB_202503",
        rationale:
          "Pins the marker database release: the single most important reproducibility parameter here. The same reads against a different release yield different clade names and abundances.",
        sensitive: true,
      },
      {
        flag: "--unclassified_estimation",
        rationale:
          "Reports the fraction with no marker match. Without it abundances are renormalised over detected clades only, which silently overstates what was identified.",
        sensitive: true,
      },
      {
        flag: "-t",
        value: "rel_ab_w_read_stats",
        rationale:
          "Adds estimated read counts beside relative abundance. Several differential-abundance methods require counts; the default gives percentages only.",
        sensitive: true,
      },
      {
        flag: "--bowtie2out",
        rationale:
          "Caches read-to-marker alignments so re-running with a different output type takes seconds instead of repeating the mapping.",
      },
    ],
    checkpoints: [
      "Unclassified fraction below roughly 20 to 30% for human gut samples.",
      "Detected species count is plausible for the body site: a healthy adult stool sample typically yields 50 to 200 species.",
      "The database release string is recorded next to the results.",
    ],
    caveats: [
      "MetaPhlAn estimates relative abundance of cells, not of reads. Its output is not directly comparable to k-mer classifiers such as Kraken2, which report read proportions.",
      "Taxa absent from CHOCOPhlAn cannot be reported at all: they fall into the unclassified fraction rather than surfacing as novel.",
      "Output is compositional. Do not run t-tests or Pearson correlations on these percentages; see the statistics section on the Methods page.",
    ],
    citations: ["metaphlan4", "cami2", "sun2021bench", "compositional"],
    runtime: "≈10 to 40 min per sample at 8 threads, once the database is cached.",
  },
  {
    id: "humann",
    name: "HUMAnN 3",
    stage: "Functional Profiling",
    shortDescription: "What can microbes do?",
    description:
      "HUMAnN quantifies metabolic pathways and UniRef gene families. Uses ChocoPhlAn (nucleotide/Bowtie2) and UniRef50 (DIAMOND protein search). For faster runs after external MetaPhlAn, use --bypass-prescreen and --bypass-nucleotide-search.",
    environment: "humann-env",
    tool: "HUMAnN 3.9 + DIAMOND + Bowtie2",
    commands: [
      "humann_databases --download chocophlan full $PROJECT/dbs/humann/chocophlan --update-config yes",
      "humann_databases --download uniref uniref50_diamond $PROJECT/dbs/humann/uniref --update-config yes",
      "wget --continue http://huttenhower.sph.harvard.edu/humann_data/chocophlan/full_chocophlan.v201901_v31.tar.gz",
      "humann_config --update database_folders nucleotide $PROJECT/dbs/humann/chocophlan",
      "humann_config --update database_folders protein $PROJECT/dbs/humann/uniref/uniref",
      "humann --input $PROJECT/host_removed/combined/healthy_nohost_combined.fastq.gz \\",
      "  --output $PROJECT/results/section3/humann/healthy \\",
      "  --threads 4 --bypass-prescreen --bypass-nucleotide-search",
      "humann_renorm_table --input healthy_nohost_combined_genefamilies.tsv \\",
      "  --output healthy_genefamilies_cpm.tsv --units cpm",
      "humann_regroup_table --input healthy_genefamilies_cpm.tsv --groups uniref50_rxn --output healthy_ko.tsv",
    ],
    outputs: [
      "healthy_nohost_combined_genefamilies.tsv (16.1 MB, UniRef gene families in RPK)",
      "healthy_nohost_combined_pathabundance.tsv (49.6 KB, pathway abundance)",
      "healthy_nohost_combined_pathcoverage.tsv (48.6 KB, pathway completeness)",
      "healthy_genefamilies_cpm.tsv (CPM normalized)",
      "healthy_pathabundance_cpm.tsv",
      "healthy_ko.tsv (regrouped reactions)",
    ],
    interpretOutput:
      "genefamilies.tsv: functional profiling, heatmaps, differential analysis. pathabundance.tsv: metabolic pathway quantification. pathcoverage.tsv: pathway completeness. Correlate taxa (MetaPhlAn) with pathways at community level.",
    notes: [
      "ChocoPhlAn = nucleotide DB (Bowtie2); UniRef50 = protein DB (DIAMOND).",
      "Bypass mode: protein search only, valid when MetaPhlAn is run separately.",
      "Functional profiling can take 15+ hours on large samples (DIAMOND ~51% RAM, 296% CPU).",
      "178,924 gene families detected; 53% reads unaligned after translated search.",
      "humann_regroup_table uses uniref50_rxn (not uniref50_ko) for reaction-level summaries.",
    ],
    rationale:
      "Taxonomy answers who is present; it does not tell you what the community can do. Two samples with different species can carry near-identical metabolic capacity, and function is often the more stable signal. HUMAnN quantifies that capacity as gene families and MetaCyc pathway abundances.",
    parameters: [
      {
        flag: "--taxonomic-profile",
        value: "*_profile.txt",
        rationale:
          "Reuses an existing MetaPhlAn profile instead of re-running the prescreen. This is the right way to skip duplicated work while keeping species stratification.",
        sensitive: true,
      },
      {
        flag: "--bypass-nucleotide-search",
        rationale:
          "Skips ChocoPhlAn and its ~16 GB download. The cost is real: species-stratified output is lost and every read is routed to translated search, which usually increases wall-clock time.",
        sensitive: true,
      },
      {
        flag: "--protein-database",
        value: "uniref50 | uniref90",
        rationale:
          "UniRef90 is the HUMAnN default and resolves function more finely for well-characterised communities such as human gut. UniRef50 clusters harder: more sensitive, but coarser annotation.",
        sensitive: true,
      },
      {
        flag: "--remove-temp-output",
        rationale:
          "Intermediate DIAMOND and Bowtie2 files can several times exceed the input FASTQ. Keep them only while debugging.",
      },
    ],
    checkpoints: [
      "Gene family output is non-empty and the count is plausible (order 10^5 for a deep gut sample).",
      "Unaligned fraction is recorded. If it exceeds ~50%, functional coverage is partial and should be reported as such.",
      "Tables were normalised with humann_renorm_table before any cross-sample comparison.",
    ],
    caveats: [
      "Gene families are reported in RPK, which scales with library size. Comparing raw RPK across samples compares sequencing depth, not biology.",
      "Pathway abundance is inferred from gene presence against MetaCyc. It describes genomic potential, not expressed or active metabolism. That requires metatranscriptomics.",
      "In this run 53% of reads were unaligned after translated search. That is common with UniRef50 at moderate depth and means the functional picture is incomplete, not that the run failed.",
      "Concatenating samples before running HUMAnN destroys within-group variance and makes statistical testing impossible. Run per sample and combine with humann_join_tables.",
    ],
    citations: ["biobakery3", "diamond", "uniref", "metacyc"],
    runtime:
      "≈15 h for a large sample in protein-only mode at 4 threads. The tiered search is usually faster because most reads resolve before DIAMOND.",
  },
  {
    id: "insights",
    name: "Biological Insights",
    stage: "Interpretation",
    shortDescription: "Compare & visualize",
    description:
      "Combine taxonomic (MetaPhlAn) and functional (HUMAnN) profiles to answer biological questions. Typical downstream outputs: barplots per condition, combined comparison plots, species heatmaps, diversity estimates, and PCA ordination.",
    outputs: [
      "Healthy vs disease barplots",
      "Top species comparison heatmaps",
      "Alpha/beta diversity estimates",
      "PCA ordination plots",
      "Taxa ↔ pathway correlation (community level)",
    ],
    notes: [
      "You can correlate genus-level enrichment with pathway abundance.",
      "Species-resolved gene attribution requires full HUMAnN (no bypass flags).",
      "Organize final deliverables in results/section0 (QC), section2 (MetaPhlAn), section3 (HUMAnN).",
    ],
    rationale:
      "This is where a table becomes a claim, and where most methodological errors are made. The profiling steps are largely mechanical; the analysis decisions taken here determine whether a difference between groups means anything.",
    checkpoints: [
      "Prevalence and abundance filters were fixed before group labels were consulted.",
      "Abundances were CLR-transformed, or a compositional method was used, before testing.",
      "Group separation was tested with PERMANOVA and dispersion checked with betadisper.",
      "At least two differential-abundance methods were run and their agreement reported.",
      "P-values were FDR-corrected across the whole feature set.",
    ],
    caveats: [
      "Relative abundances are compositional: they sum to a constant, so one taxon rising forces others to appear to fall. Standard tests on proportions inflate false positives.",
      "With one sample per group there is no within-group variance, so no test is possible. Treat single-sample output as a pipeline check, not a result.",
      "Relative abundance is not absolute abundance. If total microbial load differs between groups (common with inflammation or antibiotics), proportional shifts can invert the direction of the real change.",
    ],
    citations: ["compositional", "nearing2022", "ancombc", "aldex2", "rarefy"],
  },
];

export const pipelineSummary =
  "RAW FASTQ → FastQC (raw) → fastp → FastQC (trimmed) → Host removal (GRCh38) → FastQC (nohost) → MultiQC → MetaPhlAn → HUMAnN → Results";

/**
 * What the subway map needs from each step. Kept apart from the full steps so
 * the commands, parameters and citations are not shipped to it a second time.
 */
export const pipelineStations = fullPipelineSteps.map(
  ({ id, name, shortDescription, stage }) => ({ id, name, shortDescription, stage })
);
