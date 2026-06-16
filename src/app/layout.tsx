import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "MetaLearn — Shotgun Metagenomics Education",
    template: "%s | MetaLearn",
  },
  description:
    "Master shotgun metagenomics from NCBI/ENA downloads through micromamba, GRCh38 host removal, MetaPhlAn 4, and HUMAnN 3. Production Metapipeline commands and outputs.",
  keywords: [
    "metagenomics",
    "shotgun sequencing",
    "bioinformatics",
    "metapipeline",
    "FastQC",
    "fastp",
    "MetaPhlAn",
    "HUMAnN",
    "micromamba",
    "microbiome",
    "GRCh38",
  ],
  authors: [{ name: "MetaLearn / Metapipeline" }],
  openGraph: {
    title: "MetaLearn — Shotgun Metagenomics Education",
    description:
      "Production pipeline from raw FASTQ to taxonomic and functional insights.",
    type: "website",
    images: ["/images/microbiome-hero.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased min-h-screen`}
      >
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
