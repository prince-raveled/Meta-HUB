import Link from "next/link";

import {

  FlaskConical,

  FileText,

  Users,

  ArrowRight,

  Dna,

  Shield,

  Microscope,

  BarChart3,

} from "lucide-react";

import { Button } from "@/components/ui/button";

import { pipelineOrder } from "@/data/site";

import type { Metadata } from "next";



export const metadata: Metadata = {

  title: "Research",

  description:

    "Research-level metagenomics — MAG reconstruction, AMR detection, strain profiling, and publication workflows.",

};



const researchTopics = [

  {

    icon: FlaskConical,

    title: "MAG Genome Reconstruction",

    description:

      "MEGAHIT assembly → Bowtie2/samtools mapping → CoverM → MetaBAT2 binning → CheckM quality → CheckM phylogeny. Produces high-quality metagenome-assembled genomes for annotation.",

  },

  {

    icon: Shield,

    title: "AMR & Virulence (Read-Based)",

    description:

      "CARD (RGI), VFDB (DIAMOND BLASTX), and PlasmidFinder for antimicrobial resistance, virulence factors, and plasmid mobility profiling from host-removed reads.",

  },

  {

    icon: Microscope,

    title: "Strain-Level Profiling",

    description:

      "inStrain on Bowtie2-aligned BAMs against high-quality MAGs or reference genomes. SNP-aware, population-genomics based — accepted by reviewers over marker-based guessing.",

  },

  {

    icon: Dna,

    title: "Genome Annotation",

    description:

      "Prokka for rapid prokaryotic annotation; InterProScan for functional domain assignment. GO, Pfam, and CDD summaries for MAG-level functional characterization.",

  },

  {

    icon: BarChart3,

    title: "R Visualization Stack",

    description:

      "phyloseq, ggplot2, vegan, pheatmap, tidyverse for taxonomic barplots, Shannon/Bray–Curtis diversity, PCoA/PCA, HUMAnN pathway plots, and AMR/VF heatmaps.",

  },

  {

    icon: FileText,

    title: "Publication Workflows",

    description:

      "Organize results into section0 (QC), section2 (MetaPhlAn), section3 (HUMAnN), section4 (AMR). MultiQC + reproducible micromamba envs + git version control.",

  },

];



export default function ResearchPage() {

  const optionalPhases = pipelineOrder.filter((p) =>

    p.phase.startsWith("Optional")

  );



  return (

    <div className="pt-24 pb-20">

      <div className="container mx-auto px-4 sm:px-6 lg:px-8">

        <div className="max-w-3xl mx-auto text-center mb-16">

          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">

            Research <span className="text-gradient">Level</span>

          </h1>

          <p className="text-lg text-muted-foreground">

            Beyond read-based QC and profiling — MAG reconstruction, resistance

            gene detection, strain-resolved variation, and publication-ready

            statistical visualization.

          </p>

        </div>



        <div className="max-w-5xl mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">

          {researchTopics.map((topic) => (

            <div

              key={topic.title}

              className="glass glass-hover rounded-2xl p-6 border border-white/10"

            >

              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 mb-4 w-fit">

                <topic.icon className="w-6 h-6 text-cyan-400" />

              </div>

              <h2 className="text-lg font-semibold text-foreground mb-2">

                {topic.title}

              </h2>

              <p className="text-sm text-muted-foreground leading-relaxed">

                {topic.description}

              </p>

            </div>

          ))}

        </div>



        <div className="max-w-4xl mx-auto mb-16">

          <h2 className="text-2xl font-bold text-foreground mb-6 text-center">

            Optional Pipeline Extensions

          </h2>

          <div className="space-y-3">

            {optionalPhases.map((phase) => (

              <div

                key={phase.phase}

                className="glass rounded-xl p-5 border border-white/10"

              >

                <h3 className="font-semibold text-cyan-300 text-sm uppercase tracking-wider mb-2">

                  {phase.phase}

                </h3>

                <p className="text-sm text-muted-foreground">

                  {phase.steps.join(" → ")}

                </p>

              </div>

            ))}

          </div>

        </div>



        <div className="max-w-3xl mx-auto glass rounded-2xl p-8 border border-white/10 text-center">

          <Users className="w-8 h-8 text-cyan-400 mx-auto mb-4" />

          <h2 className="text-2xl font-bold text-foreground mb-4">

            Ready for Advanced Topics?

          </h2>

          <p className="text-muted-foreground mb-6">

            Complete the core pipeline (QC → MetaPhlAn → HUMAnN) first, then

            explore MAG binning, AMR profiling, inStrain, and R-based

            visualization in the full Metapipeline order.

          </p>

          <Button variant="glow" asChild>

            <Link href="/workflow">

              View Full Workflow

              <ArrowRight className="w-4 h-4" />

            </Link>

          </Button>

        </div>

      </div>

    </div>

  );

}

