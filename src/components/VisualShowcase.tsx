"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { showcaseImages } from "@/data/site";

export function VisualShowcase() {
  return (
    <section
      className="py-20 sm:py-28 relative overflow-hidden"
      aria-labelledby="showcase-heading"
    >
      <div
        className="absolute inset-0 bg-glow-purple opacity-20 pointer-events-none"
        aria-hidden="true"
      />
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="text-center mb-14 max-w-3xl mx-auto">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80 mb-3 font-medium">
            Scientific Visualization
          </p>
          <h2
            id="showcase-heading"
            className="text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground mb-4"
          >
            Explore the <span className="text-gradient-cyan">Microscopic World</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            High-fidelity 3D renders of gut microbiomes, microbial networks, and
            intestinal landscapes — the biological context behind every pipeline step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {showcaseImages.map((image, index) => (
            <motion.article
              key={image.src}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group relative"
            >
              <div className="glass rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-400/30 transition-all duration-500 hover:shadow-2xl hover:shadow-cyan-500/10">
                <div className="relative aspect-[3/4] sm:aspect-[4/5] overflow-hidden">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6">
                    <h3 className="text-lg font-semibold text-foreground mb-1">
                      {image.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {image.caption}
                    </p>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
