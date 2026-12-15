import type { MetadataRoute } from "next";
import { templates } from "@/data/templates";
import { SITE_URL } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  // Owner-review legal notices remain noindex until approved.
  return [
    "/",
    "/templates",
    ...templates.map((template) => `/editor/${template.id}`),
  ].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path === "/templates" ? 0.9 : 0.7,
  }));
}
