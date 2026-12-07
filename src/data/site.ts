/**
 * Absolute origin for metadata, sitemap and robots. NEXT_PUBLIC_SITE_URL wins
 * (set it if a custom domain is added); otherwise Vercel's production domain,
 * then the known deployment.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://meta-hub-liard.vercel.app");

export const siteConfig = {
  name: "MetaLearn",
  tagline: "Shotgun Metagenomics Education",
  contactEmail: "princeatspace@gmail.com",
  contactLabel: "princeatspace@gmail.com",
  toolsPageHref: "/tools",
  toolsPageLabel: "Official Tool Repos",
  studyExample: "PRJNA801448",
  sampleIds: {
    healthy: "SRR6303066",
    disease: "SRR6303059",
  },
} as const;

export const pipelineOrder = [
  {
    phase: "Core QC",
    steps: ["FastQC (raw)", "fastp trimming", "FastQC (trimmed)", "Host removal (GRCh38)", "FastQC (nohost)", "MultiQC"],
    color: "cyan" as const,
  },
  {
    phase: "Read-Based Profiling",
    steps: ["MetaPhlAn 4 taxonomy", "HUMAnN 3 functional profiling"],
    color: "magenta" as const,
  },
  {
    phase: "Optional — AMR & Virulence",
    steps: ["CARD (RGI)", "VFDB (DIAMOND)", "PlasmidFinder"],
    color: "amber" as const,
  },
  {
    phase: "Optional — Genome Reconstruction",
    steps: ["MEGAHIT", "Bowtie2 + samtools", "CoverM", "MetaBAT2", "CheckM", "CheckM Tree"],
    color: "teal" as const,
  },
  {
    phase: "Optional — Strain-Level",
    steps: ["inStrain (SNP-aware profiling on MAGs or reference genomes)"],
    color: "purple" as const,
  },
  {
    phase: "Annotation & Visualization",
    steps: ["Prokka", "InterProScan", "R / phyloseq / ggplot2 / vegan / pheatmap"],
    color: "rose" as const,
  },
];

/**
 * Phase labels arrive as "Optional — Genome Reconstruction". Splitting the
 * qualifier out lets every heading sit at the same weight, with "optional"
 * demoted to a marginal note instead of shouting inside the title.
 *
 * Lives here rather than in a component so server-rendered pages can call it:
 * a function exported from a "use client" module cannot be invoked on the
 * server, only rendered as a component.
 */
export function splitPhaseLabel(label: string) {
  const match = label.match(/^Optional\s*[—–-]\s*(.+)$/i);
  return match
    ? { name: match[1], optional: true }
    : { name: label, optional: false };
}

export const sequencingComparison = [
  {
    aspect: "Target",
    amplicon: "Single gene (e.g. 16S rRNA)",
    shotgun: "All DNA in the sample",
  },
  {
    aspect: "Cost",
    amplicon: "Lower — cheaper per sample",
    shotgun: "Higher — deeper sequencing required",
  },
  {
    aspect: "Who is there?",
    amplicon: "Yes (genus-level typical)",
    shotgun: "Yes — species/strains with MetaPhlAn",
  },
  {
    aspect: "Which genes?",
    amplicon: "No",
    shotgun: "Yes — HUMAnN gene families",
  },
  {
    aspect: "What functions?",
    amplicon: "Limited inference",
    shotgun: "Yes — pathway abundance & coverage",
  },
];

export const humannModeComparison = [
  { feature: "MetaPhlAn prescreen", full: "Yes", proteinOnly: "No" },
  { feature: "Nucleotide search (ChocoPhlAn)", full: "Yes", proteinOnly: "No" },
  { feature: "Protein search (DIAMOND/UniRef)", full: "Yes", proteinOnly: "Yes" },
  { feature: "Gene families output", full: "Yes", proteinOnly: "Yes" },
  { feature: "Pathway abundance", full: "Yes", proteinOnly: "Yes" },
  { feature: "Species-stratified genes", full: "Yes", proteinOnly: "No" },
  { feature: "Disk / RAM requirement", full: "Massive", proteinOnly: "Moderate" },
  { feature: "Laptop feasibility", full: "Difficult", proteinOnly: "Feasible" },
];

export const scientificReferences = [
  {
    title: "fastp: ultra-fast FASTQ preprocessor",
    authors: "Chen et al.",
    doi: "10.1093/bioinformatics/bty560",
    url: "https://github.com/OpenGene/fastp",
  },
  {
    title: "MultiQC: summarize analysis results",
    authors: "Ewels et al.",
    doi: "10.1093/bioinformatics/btw354",
    url: "https://github.com/MultiQC/MultiQC",
  },
  {
    title: "A new genomic blueprint of the human gut microbiota",
    authors: "Almeida et al.",
    doi: "10.1038/s41586-019-0965-1",
    url: "https://www.nature.com/articles/s41586-019-0965-1",
  },
  {
    title: "16S or Shotgun Metagenomics characterization",
    authors: "Jovel et al.",
    pmid: "27148170",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4837688/",
  },
  {
    title: "Introduction to shotgun metagenomic data analysis",
    authors: "Sharpton",
    doi: "10.3389/fpls.2014.00209",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4059276/",
  },
  {
    title: "HUMAnN 2 community profiling",
    authors: "Franzosa et al.",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6235447/",
  },
];

export const showcaseImages = [
  {
    src: "/images/microbiome-gut-dna-tint.webp",
    alt: "Translucent gut microbiome with DNA helix and colorful microbial spheres",
    title: "Gut Microbiome & Genomics",
    caption: "Shotgun metagenomics links host anatomy, microbial communities, and genomic data.",
  },
  {
    src: "/images/microbiome-network-tint.webp",
    alt: "Microscopic network of cells, viruses, and branching connective tissue",
    title: "Microbial Ecosystem Depth",
    caption: "Marker-gene profiling reveals taxa, viruses, and functional potential in complex communities.",
  },
  {
    src: "/images/microbiome-villi-tint.webp",
    alt: "Coral-like villi structures with glowing cyan and yellow microbial particles",
    title: "Intestinal Landscape",
    caption: "From raw FASTQ through QC and host removal to taxonomic and functional insight.",
  },
];
