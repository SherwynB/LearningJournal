import type { MetadataRoute } from "next";
import research from "./data/research.json";
import { toolArticles } from "./data/tools";
import { siteUrl } from "./lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/research", "/research/llm-learning", "/tools", "/projects", "/about"];
  return [
    ...staticRoutes.map((route) => ({ url: `${siteUrl}${route}` })),
    ...research.map((article) => ({ url: `${siteUrl}/research/${article.slug}` })),
    ...toolArticles.map((tool) => ({ url: `${siteUrl}/tools/${tool.slug}` })),
  ];
}
