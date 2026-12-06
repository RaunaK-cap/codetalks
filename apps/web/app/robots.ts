import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

/* Crawl the public pages only; everything behind sign-in stays out of the index. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/auth"],
      disallow: ["/api/", "/dashboard", "/history", "/sources", "/settings", "/interview", "/interviews/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
