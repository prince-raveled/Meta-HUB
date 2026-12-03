import { ImageResponse } from "next/og";

/*
 * Link-preview card (WhatsApp, LinkedIn, Slack, X). Generated at build time in
 * the site's own palette at the 1200x630 size every platform expects — the
 * portrait showcase PNG used before was cropped to a sliver and weighed ~1 MB.
 */
export const alt = "MetaLearn — A Reproducible Shotgun Metagenomics Pipeline";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const PAPER = "#f5f2e9";
const BRASS = "#8a6524";
const INK = "#1f1b16";
const MUTED = "#5c5346";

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
          padding: "72px 80px",
          background: PAPER,
          color: INK,
          fontFamily: "serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div
            style={{
              width: 44,
              height: 16,
              borderRadius: 8,
              background: BRASS,
              transform: "rotate(-36deg)",
            }}
          />
          <div style={{ fontSize: 34, letterSpacing: 1 }}>MetaLearn</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 20,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: MUTED,
              marginBottom: 24,
            }}
          >
            Shotgun Metagenomics · Reproducible Workflow
          </div>
          <div style={{ fontSize: 76, lineHeight: 1.05, maxWidth: 940 }}>
            From raw FASTQ to a defensible result
          </div>
        </div>

        <div
          style={{
            display: "flex",
            fontSize: 24,
            color: MUTED,
            borderTop: `2px solid ${BRASS}`,
            paddingTop: 24,
          }}
        >
          FastQC · fastp · Bowtie2/GRCh38 · MultiQC · MetaPhlAn 4 · HUMAnN 3
        </div>
      </div>
    ),
    size
  );
}
