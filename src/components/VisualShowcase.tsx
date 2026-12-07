import Image from "next/image";
import { showcaseImages } from "@/data/site";
import { SectionHeading } from "@/components/SectionHeading";

/**
 * Was a WebGL sphere of images that spun on drag. It read as a graphics demo
 * rather than a reference site, so this is now a plain figure grid.
 * It is recoverable from git history if that treatment is ever wanted back.
 */
export function VisualShowcase({ index }: { index?: string }) {
  return (
    <section
      className="py-20 sm:py-28 border-y border-border atmo-2"
      aria-labelledby="showcase-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading id="showcase-heading" index={index} title="What the reads came from">
          Every FASTQ in this pipeline started as a community of organisms in
          a host. These are artistic renderings, not micrographs — a reminder
          of the system the numbers describe.
        </SectionHeading>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseImages.map((img) => (
            <figure key={img.src}>
              {/*
               * Aspect matches the sources (roughly 550x880 portrait). The
               * previous 4/3 landscape box cropped away most of each frame
               * through object-cover, which is why they read as abstract line
               * work rather than the subject.
               *
               * The paper background is load-bearing, not decoration: it gives
               * the box a finished appearance while the image streams in, so a
               * slow or failed request degrades to a blank plate instead of a
               * broken-image glyph.
               */}
              <div className="relative aspect-[5/6] overflow-hidden rounded-xl border border-border bg-paper-200">
                {/*
                 * Served as the baked WebP, not re-encoded: the optimizer's
                 * AVIF is slow to decode, and that decode landed on the first
                 * frame the image scrolled into, stalling the scroll. At
                 * ~70 KB the files need no further compression, and eager
                 * loading decodes them during page load instead.
                 */}
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  unoptimized
                  loading="eager"
                  className="object-cover"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                />
              </div>
              <figcaption className="mt-3">
                <p className="text-sm font-medium text-foreground">
                  {img.title}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">
                  {img.caption}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
