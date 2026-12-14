import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const rawSiteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "").trim();
  const siteUrl = /^https?:\/\/.+/.test(rawSiteUrl)
    ? rawSiteUrl.replace(/\/+$/, "")
    : "https://finsmart-ai-eight.vercel.app";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
