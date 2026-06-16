"use client";



import Link from "next/link";

import Image from "next/image";

import { motion } from "framer-motion";

import { ArrowRight, Clock, Terminal, Dna } from "lucide-react";

import { Button } from "@/components/ui/button";

import { ParticleBackground } from "@/components/ParticleBackground";

import { siteConfig } from "@/data/site";



export function HeroSection() {

  return (

    <section

      className="relative min-h-[100svh] flex items-center overflow-hidden"

      aria-labelledby="hero-heading"

    >

      <div className="absolute inset-0 z-0">

        <Image

          src="/images/microbiome-hero.png"

          alt="3D visualization of gut microbiome with DNA helix and microbial communities"

          fill

          priority

          className="object-cover object-center scale-105"

          sizes="100vw"

        />

        <div className="absolute inset-0 bg-hero-overlay" />

        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-transparent to-background" />

        <ParticleBackground />

      </div>



      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 pt-28 pb-24">

        <div className="max-w-4xl">

          <motion.nav

            initial={{ opacity: 0, y: 16 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.5 }}

            className="flex items-center gap-2 text-xs text-muted-foreground mb-6"

            aria-label="Breadcrumb"

          >

            <Link href="/" className="hover:text-foreground transition-colors">Main</Link>

            <span>/</span>

            <span className="text-foreground/80">Shotgun Metagenomics Pipeline</span>

          </motion.nav>



          <motion.div

            initial={{ opacity: 0, y: 16 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.5, delay: 0.05 }}

            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-cyan-500/15 text-cyan-300 border border-cyan-500/25 mb-6"

          >

            <Terminal className="w-3.5 h-3.5" />

            Shotgun Metagenomics Workflow

          </motion.div>



          <motion.h1

            id="hero-heading"

            initial={{ opacity: 0, y: 24 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.1 }}

            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.05]"

          >

            Master{" "}

            <span className="text-gradient-warm">Shotgun</span>

            <br />

            Metagenomics Analysis

          </motion.h1>



          <motion.p

            initial={{ opacity: 0, y: 24 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.2 }}

            className="text-lg sm:text-xl text-muted-foreground max-w-2xl mb-8 leading-relaxed"

          >

            From NCBI/ENA FASTQ downloads through micromamba environments, GRCh38 host

            removal, MetaPhlAn 4 taxonomy, and HUMAnN 3 functional profiling — with

            real commands, output filenames, and interpretation from the production pipeline.

          </motion.p>



          <motion.div

            initial={{ opacity: 0, y: 24 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.25 }}

            className="flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground mb-10"

          >

            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/10">

              <Dna className="w-3.5 h-3.5 text-cyan-400" />

              Metagenomics

            </span>

            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/5 border border-white/10">

              <Clock className="w-3.5 h-3.5 text-purple-400" />

              Beginner → Research

            </span>

            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10">

              Linux CLI · micromamba

            </span>

            <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10">

              Study: {siteConfig.studyExample}

            </span>

          </motion.div>



          <motion.div

            initial={{ opacity: 0, y: 24 }}

            animate={{ opacity: 1, y: 0 }}

            transition={{ duration: 0.6, delay: 0.3 }}

            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4"

          >

            <Button variant="glow" size="lg" asChild>

              <Link href="/workflow">

                Explore Workflow

                <ArrowRight className="w-5 h-5" />

              </Link>

            </Button>

            <Button variant="outline" size="lg" asChild>

              <Link href="/learn">Start Learning</Link>

            </Button>

            <Button variant="ghost" size="lg" asChild className="text-muted-foreground">

              <Link href={siteConfig.toolsPageHref}>Official Tool Repos</Link>

            </Button>

          </motion.div>

        </div>

      </div>

    </section>

  );

}

