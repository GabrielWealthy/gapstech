import type { MetadataRoute } from "next";

const SITE_URL = "https://www.gapstechs.com";

/* The admin area is behind auth and has no public value, so keep it out of
   the index; everything else is crawlable. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/admin",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
