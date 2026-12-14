import type { CurrencyCode } from "./types";
import { CURRENCY_RATES_USD } from "./financeMath";

export interface LiveRatesPayload {
  rates: Record<CurrencyCode, number>;
  source: "live" | "fallback";
  updatedAt: string;
  provider: string;
}

const SUPPORTED_CODES: CurrencyCode[] = [
  "USD",
  "INR",
  "EUR",
  "GBP",
  "AED",
  "JPY",
  "CAD",
  "AUD",
];

export async function fetchLiveCurrencyRates(): Promise<LiveRatesPayload> {
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) {
      throw new Error(`FX API HTTP ${res.status}`);
    }

    const data = (await res.json()) as {
      result?: string;
      time_last_update_utc?: string;
      rates?: Record<string, number>;
    };

    if (data?.result !== "success" || !data.rates) {
      throw new Error("Unexpected FX API payload");
    }

    const nextRates: Record<CurrencyCode, number> = { ...CURRENCY_RATES_USD };
    for (const code of SUPPORTED_CODES) {
      const val = data.rates[code];
      if (typeof val === "number" && Number.isFinite(val) && val > 0) {
        nextRates[code] = val;
      }
    }
    nextRates.USD = 1;

    return {
      rates: nextRates,
      source: "live",
      updatedAt: data.time_last_update_utc || new Date().toUTCString(),
      provider: "open.er-api.com",
    };
  } catch {
    return {
      rates: { ...CURRENCY_RATES_USD },
      source: "fallback",
      updatedAt: new Date().toUTCString(),
      provider: "offline-reference",
    };
  }
}
