import { NextResponse } from "next/server";
import { fetchLiveCurrencyRates } from "@/lib/liveRates";

export async function GET() {
  const payload = await fetchLiveCurrencyRates();
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
