import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const siteUrl = /^https?:\/\/.+/.test(rawSiteUrl)
    ? rawSiteUrl.replace(/\/+$/, "")
    : "https://finsmart-ai-eight.vercel.app";

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
