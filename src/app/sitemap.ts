import type { MetadataRoute } from "next";
import { navLinks, tools, learnSections } from "@/data/content";
import { siteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...navLinks.map((link) => link.href),
    ...tools.map((tool) => `/tools/${tool.id}`),
    ...learnSections.map((section) => `/learn/${section.slug}`),
  ];

  return paths.map((path) => ({
    url: new URL(path, siteUrl).toString(),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path.split("/").length > 2 ? 0.6 : 0.8,
  }));
}
