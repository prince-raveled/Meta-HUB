import { ImageResponse } from "next/og";

/*
 * Link-preview card (WhatsApp, LinkedIn, Slack, X). Generated at build time in
 * the site's dark lab palette at the 1200x630 size every platform expects —
 * the portrait showcase PNG used before was cropped to a sliver and weighed
 * ~1 MB. The strip at the bottom is the subway map in miniature.
 */
export const alt = "MetaLearn — A Reproducible Shotgun Metagenomics Pipeline";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const GROUND = "#05080f";
const INK = "#f1f5f9";
const MUTED = "#a3b3c6";
const MAGENTA = "#f472d0";
const LIME = "#a3e635";
const AMBER = "#fbbf24";

/*
 * The Genome Ring mark, dark-background version (the same geometry as
 * components/GenomeRingMark), passed as an SVG data URI: the image renderer
 * draws a plain <img> more reliably than inline SVG markup.
 */
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M103.07 12.05 A88 88 0 0 1 184.15 125.73 L167.99 136.15 L163.12 119.3 A66 66 0 0 0 102.3 34.04 L117.32 24.97 Z" fill="#3FD0BC"/><path d="M172.96 149.21 A88 88 0 0 1 80.2 185.74 L68.68 170.34 L85.15 164.31 A66 66 0 0 0 154.72 136.91 L154.45 154.45 Z" fill="#F5B05C"/><path d="M56 176.21 A88 88 0 0 1 12.33 107.67 L23.42 91.95 L34.25 105.75 A66 66 0 0 0 67 157.16 L49.48 158.11 Z" fill="#7EA6F2"/><path d="M13.92 81.7 A88 88 0 0 1 77.22 15 L94.63 23.19 L82.92 36.25 A66 66 0 0 0 35.44 86.28 L29.12 69.91 Z" fill="#F27D99"/><circle cx="100" cy="100" r="56" stroke="#F5F2EA" stroke-width="2.5" stroke-dasharray="1 7"/><path d="M129.57 64.76 Q107.81 101.73 111.91 144.43" stroke="#3FD0BC" stroke-width="5.5"/><circle cx="129.57" cy="64.76" r="5" fill="#F5F2EA"/><circle cx="111.91" cy="144.43" r="5" fill="#F5F2EA"/><path d="M107.99 145.3 Q93.45 104.59 60.16 77" stroke="#F5B05C" stroke-width="5.5"/><circle cx="107.99" cy="145.3" r="5" fill="#F5F2EA"/><circle cx="60.16" cy="77" r="5" fill="#F5F2EA"/><path d="M56.77 115.73 Q94.34 94.34 115.73 56.77" stroke="#7EA6F2" stroke-width="5.5"/><circle cx="56.77" cy="115.73" r="5" fill="#F5F2EA"/><circle cx="115.73" cy="56.77" r="5" fill="#F5F2EA"/></svg>`;
const MARK_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(MARK_SVG)}`;

/** The read path as coloured segments: preprocessing, profiling, interpretation. */
const LINE = [
  { color: MAGENTA, flex: 5 },
  { color: LIME, flex: 3 },
  { color: AMBER, flex: 1 },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "68px 80px 64px",
          background: GROUND,
          backgroundImage: `radial-gradient(circle at 92% 18%, rgba(34, 211, 238, 0.22), transparent 46%), radial-gradient(circle at 6% 4%, rgba(244, 114, 208, 0.18), transparent 40%)`,
          color: INK,
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders a plain img, not next/image */}
          <img src={MARK_SRC} width={64} height={64} alt="" />
          <div style={{ fontSize: 34, letterSpacing: 1 }}>MetaLearn</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: MAGENTA,
              marginBottom: 24,
            }}
          >
            Shotgun Metagenomics · Reproducible Workflow
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.05, maxWidth: 940 }}>
            From raw FASTQ to a defensible result
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", height: 18 }}>
            {LINE.map((segment) => (
              <div
                key={segment.color}
                style={{ flex: segment.flex, height: 8, background: segment.color }}
              />
            ))}
            <div
              style={{
                width: 18,
                height: 18,
                borderRadius: 9,
                border: `4px solid ${AMBER}`,
                background: GROUND,
              }}
            />
          </div>
          <div style={{ display: "flex", fontSize: 24, color: MUTED }}>
            FastQC · fastp · Bowtie2/GRCh38 · MultiQC · MetaPhlAn 4 · HUMAnN 3
          </div>
        </div>
      </div>
    ),
    size
  );
}
