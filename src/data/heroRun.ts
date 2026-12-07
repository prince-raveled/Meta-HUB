import { siteConfig } from "@/data/site";

/**
 * The run animated in the home-page hero.
 *
 * Only the host fraction is a measurement — 4.73% of reads aligned to GRCh38
 * in the disease run of the worked example (also quoted in keyInsights and in
 * the host-removal step). Everything else is illustrative and labelled as such
 * on the page: the input is the 10 M read pairs this site quotes runtimes at,
 * the fastp loss is a typical figure, and the taxa are a plausible gut profile,
 * not this study's result.
 */
export const heroRun = {
  rawReadPairs: 10_000_000,
  /** Illustrative: share of read pairs fastp discards. */
  fastpLoss: 0.0587,
  /** Observed: share of surviving reads that align to the human reference. */
  hostFraction: 0.0473,
  hostSourceRun: siteConfig.sampleIds.disease,
  /** Illustrative relative abundances; they sum to 1. */
  taxa: [
    { name: "Bacteroides", share: 0.28 },
    { name: "Faecalibacterium", share: 0.17 },
    { name: "Prevotella", share: 0.12 },
    { name: "Bifidobacterium", share: 0.09 },
    { name: "Akkermansia", share: 0.06 },
    { name: "other", share: 0.28 },
  ],
} as const;

export const heroRunCounts = (() => {
  const afterFastp = Math.round(heroRun.rawReadPairs * (1 - heroRun.fastpLoss));
  const afterHost = Math.round(afterFastp * (1 - heroRun.hostFraction));
  return { raw: heroRun.rawReadPairs, afterFastp, afterHost };
})();
