import type { MetadataRoute } from "next";
import { allowIndexing, siteUrl } from "@/content/site";

/** Blocks all crawling until NEXT_PUBLIC_ALLOW_INDEXING=true, so the preview never competes with the live site. */
export default function robots(): MetadataRoute.Robots {
  if (!allowIndexing) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
