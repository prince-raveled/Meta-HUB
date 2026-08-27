import Image from "next/image";
import { showcaseImages } from "@/data/site";

/**
 * Was a WebGL sphere of images that spun on drag. It read as a graphics demo
 * rather than a reference site, so this is now a plain figure grid.
 * `InfiniteMenu.tsx` is still in the repo if that treatment is ever wanted back.
 */
export function VisualShowcase() {
  return (
    <section
      className="py-20 sm:py-28 border-y border-border"
      aria-labelledby="showcase-heading"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <h2
            id="showcase-heading"
            className="text-3xl sm:text-4xl font-semibold tracking-[-0.02em] text-foreground mb-4"
          >
            What the reads came from
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Every FASTQ in this pipeline started as a community of organisms in
            a host. These are artistic renderings, not micrographs — a reminder
            of the system the numbers describe.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {showcaseImages.map((img) => (
            <figure key={img.src}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover duotone"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
