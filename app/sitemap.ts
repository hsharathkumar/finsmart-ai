import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

const BUILD_DATE = new Date("2026-12-14T00:00:00.000Z");

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: BUILD_DATE,
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
