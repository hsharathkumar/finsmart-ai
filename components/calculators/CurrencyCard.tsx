"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowLeftRight, Globe, RefreshCw } from "lucide-react";
import type { CurrencyCode, CurrencyState } from "@/lib/types";
import type { LiveRatesPayload } from "@/lib/liveRates";
import {
  CURRENCY_RATES_USD,
  CURRENCY_SYMBOLS,
  convertCurrency,
  formatCurrency,
} from "@/lib/financeMath";

export interface CurrencyCardProps {
  state: CurrencyState;
  onChange: (next: CurrencyState) => void;
}

const CURRENCY_ORDER: CurrencyCode[] = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "AED",
  "JPY",
  "CAD",
  "AUD",
];

const CURRENCY_NAMES: Record<CurrencyCode, string> = {
  INR: "Indian Rupee",
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  AED: "UAE Dirham",
  JPY: "Japanese Yen",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
};

function sanitizeNonNegative(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function CurrencyCard({ state, onChange }: CurrencyCardProps) {
  const [rates, setRates] = useState<Record<CurrencyCode, number>>(
    CURRENCY_RATES_USD
  );
  const [rateSource, setRateSource] = useState<"live" | "fallback">("fallback");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLiveRates = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/rates");
      if (!res.ok) return;
      const data = (await res.json()) as LiveRatesPayload;
      if (data?.rates) {
        setRates(data.rates);
        setRateSource(data.source);
      }
    } catch {
      // Keep reference fallback rates when offline
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/rates")
      .then((res) => (res.ok ? (res.json() as Promise<LiveRatesPayload>) : null))
      .then((data) => {
        if (active && data?.rates) {
          setRates(data.rates);
          setRateSource(data.source);
        }
      })
      .catch(() => {
        // Keep reference fallback rates when offline
      });
    return () => {
      active = false;
    };
  }, []);

  const converted = convertCurrency(state.amount, state.from, state.to, rates);
  const unitRate =
    rates[state.from] > 0
      ? convertCurrency(1, state.from, state.to, rates)
      : 0;

  const handleSwap = () => {
    onChange({
      ...state,
      from: state.to,
      to: state.from,
    });
  };

  return (
    <section
      aria-label="Multi-Currency Converter"
      className="w-full rounded-3xl bg-white border border-[#E1E3E1] p-4 sm:p-6 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E9EEF6] text-[#0B57D0] flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#1F1F1F]">
              Multi-Currency Converter
            </h3>
            <p className="text-xs sm:text-sm text-[#444746]">
              {rateSource === "live"
                ? "Live FX market rates across 8 global currencies"
                : "Reference FX rates across 8 global currencies"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F0F4F9] px-3 py-1.5 text-xs font-medium text-[#1F1F1F]">
            <span
              className={`h-2 w-2 rounded-full ${
                rateSource === "live" ? "bg-[#137333]" : "bg-[#444746]"
              }`}
              aria-hidden="true"
            />
            1 {state.from} ={" "}
            {unitRate >= 10 ? unitRate.toFixed(2) : unitRate.toFixed(4)} {state.to}
          </span>
          <button
            type="button"
            onClick={() => void loadLiveRates()}
            disabled={isRefreshing}
            aria-label="Refresh live exchange rates"
            title="Refresh live exchange rates"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#F0F4F9] hover:bg-[#E9EEF6] text-[#0B57D0] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Converter Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div className="space-y-1.5 sm:col-span-3">
          <label
            htmlFor="currency-amount"
            className="block text-xs font-medium text-[#444746]"
          >
            Amount ({CURRENCY_SYMBOLS[state.from]} {state.from})
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base font-medium text-[#444746]">
              {CURRENCY_SYMBOLS[state.from]}
            </span>
            <input
              id="currency-amount"
              type="number"
              inputMode="decimal"
              min={0}
              step="any"
              value={state.amount === 0 ? "" : state.amount}
              placeholder="0"
              onChange={(e) =>
                onChange({
                  ...state,
                  amount: sanitizeNonNegative(e.target.value),
                })
              }
              className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none pl-10 pr-3.5 py-2.5 text-[#1F1F1F] transition-colors"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="currency-from"
            className="block text-xs font-medium text-[#444746]"
          >
            From
          </label>
          <select
            id="currency-from"
            value={state.from}
            onChange={(e) =>
              onChange({
                ...state,
                from: e.target.value as CurrencyCode,
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          >
            {CURRENCY_ORDER.map((code) => (
              <option key={code} value={code}>
                {code} — {CURRENCY_NAMES[code]} ({CURRENCY_SYMBOLS[code]})
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center sm:pb-0.5">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Swap currencies"
            title="Swap From and To currencies"
            className="min-h-[44px] min-w-[44px] w-full sm:w-11 rounded-xl bg-[#E9EEF6] hover:bg-[#D3E3FD] active:bg-[#C2D7FC] text-[#0B57D0] flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span className="text-sm font-medium sm:hidden">Swap</span>
          </button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="currency-to"
            className="block text-xs font-medium text-[#444746]"
          >
            To
          </label>
          <select
            id="currency-to"
            value={state.to}
            onChange={(e) =>
              onChange({
                ...state,
                to: e.target.value as CurrencyCode,
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          >
            {CURRENCY_ORDER.map((code) => (
              <option key={code} value={code}>
                {code} — {CURRENCY_NAMES[code]} ({CURRENCY_SYMBOLS[code]})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Prominent Converted Output */}
      <div className="rounded-2xl bg-[#E9EEF6] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-[#444746]">
            Converted Amount
          </p>
          <p className="text-2xl sm:text-3xl font-bold text-[#0B57D0] tabular-nums mt-0.5">
            {formatCurrency(converted, state.to)}
          </p>
        </div>
        <div className="text-sm text-[#444746] sm:text-right">
          <p className="font-medium text-[#1F1F1F]">
            {formatCurrency(state.amount, state.from)}
          </p>
          <p className="text-xs">
            {CURRENCY_NAMES[state.from]} → {CURRENCY_NAMES[state.to]}
          </p>
        </div>
      </div>

      {/* 8-Currency Equivalent Grid */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[#444746]">
            All 8 Currency Equivalents
          </h4>
          <span className="text-xs text-[#444746]">Tap any card to set target</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CURRENCY_ORDER.map((code) => {
            const value = convertCurrency(state.amount, state.from, code, rates);
            const isFrom = code === state.from;
            const isTo = code === state.to;
            return (
              <button
                key={code}
                type="button"
                onClick={() => onChange({ ...state, to: code })}
                className={`min-h-[44px] text-left rounded-2xl p-3 border transition-colors cursor-pointer ${
                  isTo
                    ? "bg-[#E9EEF6] border-[#0B57D0]"
                    : "bg-[#F0F4F9] border-transparent hover:bg-[#E9EEF6]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-semibold text-[#1F1F1F]">
                    {CURRENCY_SYMBOLS[code]} {code}
                  </span>
                  {isFrom && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-white text-[#444746]">
                      From
                    </span>
                  )}
                  {isTo && !isFrom && (
                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[#0B57D0] text-white">
                      Target
                    </span>
                  )}
                </div>
                <p className="text-sm font-semibold text-[#1F1F1F] tabular-nums mt-1 truncate">
                  {formatCurrency(value, code)}
                </p>
                <p className="text-[11px] text-[#444746] truncate">
                  {CURRENCY_NAMES[code]}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default CurrencyCard;
