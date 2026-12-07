import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { THEME_COLOR, THEME_STORAGE_KEY } from "@/lib/theme";
import { siteConfig, siteUrl } from "@/data/site";
import "./globals.css";

/*
 * Runs before first paint, so a visitor who chose the light theme never sees
 * a dark frame first. Dark is the default and needs no script.
 */
const themeScript = `try{if(localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY
)})==="light")document.documentElement.dataset.theme="light"}catch(e){}`;

export const viewport: Viewport = {
  themeColor: THEME_COLOR.dark,
};

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

/*
 * High stroke contrast, the way classic film title cards were set. Used for
 * headings only — at body sizes it costs readability on dense technical text.
 */
const playfair = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  // Required so Open Graph image paths resolve to absolute URLs. Falling back
  // to localhost shipped `og:image=http://localhost:3000/...` to production,
  // which broke every link preview.
  metadataBase: new URL(siteUrl),
  title: {
    default: "MetaLearn",
    template: "%s | MetaLearn",
  },
  description:
    "A shotgun metagenomics workflow documented as a methods section: exact commands, parameter rationale, QC acceptance criteria, pinned software and database versions, statistical guidance for compositional data, and stated limitations. FastQC, fastp, Bowtie2/GRCh38, MultiQC, MetaPhlAn 4, HUMAnN 3.",
  keywords: [
    "metagenomics",
    "shotgun metagenomics",
    "bioinformatics",
    "reproducible pipeline",
    "FastQC",
    "fastp",
    "Bowtie2",
    "MetaPhlAn 4",
    "HUMAnN 3",
    "micromamba",
    "microbiome",
    "GRCh38 host removal",
    "compositional data analysis",
    "CHOCOPhlAn",
    "UniRef50",
  ],
  authors: [{ name: "MetaLearn" }],
  openGraph: {
    title: "MetaLearn — A Reproducible Shotgun Metagenomics Pipeline",
    description:
      "Every command, every parameter with its reason, the thresholds that gate each stage, and what the data cannot support.",
    type: "website",
    siteName: siteConfig.name,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} font-sans antialiased min-h-screen`}
      >
        <Navbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
