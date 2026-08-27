import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  images: {
    /*
     * The default ladder runs to 3840w, but no source asset here is wider than
     * 552px, so every candidate above ~828 resolves to the same bytes — Next
     * never upscales. Advertising them just invites the browser to request
     * variants that cost optimizer work and return nothing extra.
     *
     * This mattered in practice: at high browser zoom the larger candidates
     * were selected, the dev optimizer serialised the requests, and the last
     * image in the grid timed out and rendered as a broken glyph.
     */
    deviceSizes: [640, 750, 828, 1080],
    imageSizes: [128, 256, 384],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
