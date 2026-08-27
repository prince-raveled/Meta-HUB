"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { showcaseImages } from "@/data/site";

export function HeroBackground({ interval = 8000 }: { interval?: number }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!showcaseImages || showcaseImages.length <= 1) return;
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % showcaseImages.length);
    }, interval);
    return () => clearInterval(id);
  }, [interval]);

  return (
    <div className="absolute inset-0 z-0" aria-hidden="true">
      {showcaseImages.map((img, i) => (
        <div
          key={img.src}
          className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
            i === index ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={img.src}
            alt={img.alt}
            fill
            className="object-cover object-center scale-105"
            sizes="100vw"
            priority={i === 0}
          />
        </div>
      ))}
    </div>
  );
}

export default HeroBackground;
