const rawSiteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://finsmart-ai.vercel.app")
).trim();

export const SITE_URL = (/^https?:\/\/.+/.test(rawSiteUrl)
  ? rawSiteUrl
  : "https://finsmart-ai.vercel.app"
).replace(/\/$/, "");
