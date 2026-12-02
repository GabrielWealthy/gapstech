import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/projects";

const SITE_URL = "https://www.gapstechs.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const home: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];

  /* Published case studies. If the fetch fails (e.g. during a build with no
     request context), still emit a valid sitemap with the homepage. */
  try {
    const projects = await getPublishedProjects();
    const projectEntries: MetadataRoute.Sitemap = projects.map((p) => {
      const d = new Date(p.projectDate);
      return {
        url: `${SITE_URL}/projects/${p.slug}`,
        lastModified: Number.isNaN(d.getTime()) ? new Date() : d,
        changeFrequency: "yearly",
        priority: 0.8,
      };
    });
    return [...home, ...projectEntries];
  } catch {
    return home;
  }
}
