import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl().origin;
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/join/"],
        disallow: ["/api/", "/cabins/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
