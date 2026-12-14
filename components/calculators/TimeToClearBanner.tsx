"use client";

import React from "react";
import { AlertTriangle, Calendar, Clock, Sparkles } from "lucide-react";
import type { ClearanceResult, CurrencyCode } from "@/lib/types";
import { formatCurrency } from "@/lib/financeMath";

export interface TimeToClearBannerProps {
  clearance: ClearanceResult;
  currency: CurrencyCode;
  label?: string;
  accentLabel?: string;
}

export function TimeToClearBanner({
  clearance,
  currency,
  label = "Estimated Clearance",
  accentLabel,
}: TimeToClearBannerProps) {
  if (!clearance.isFeasible) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="mt-5 rounded-2xl border border-[#F2B8B5] bg-[#FCE8E6] p-4 text-[#1F1F1F]"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F9DEDC] text-[#B3261E]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#B3261E]">
                {label}
              </span>
              {accentLabel ? (
                <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[#B3261E]">
                  {accentLabel}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-sm font-semibold text-[#1F1F1F]">
              Unable to clear on the current schedule
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#444746]">
              {clearance.warning ||
                "Monthly payment or surplus must exceed monthly interest/outflow to reach payoff."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  const monthsText =
    clearance.months === 1 ? "1 month" : `${clearance.months} months`;
  const daysText =
    clearance.days === 1 ? "1 day" : `${clearance.days.toLocaleString()} days`;

  return (
    <div
      role="region"
      aria-label={label}
      className="mt-5 rounded-2xl border border-[#D3E3FD] bg-[#E9EEF6] p-4 text-[#1F1F1F]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#0B57D0] text-white">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-[#0B57D0]">
            {label}
          </span>
        </div>

        {accentLabel ? (
          <span className="rounded-full bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#0B57D0] shadow-2xs">
            {accentLabel}
          </span>
        ) : null}
      </div>

      <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="min-w-0 rounded-xl bg-white/90 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#444746]">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#0B57D0]" aria-hidden="true" />
            <span>Exact Months</span>
          </div>
          <p className="mt-1 truncate text-base font-bold tabular-nums text-[#1F1F1F]">
            {monthsText}
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-white/90 px-3.5 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#444746]">
            <Clock className="h-3.5 w-3.5 shrink-0 text-[#0B57D0]" aria-hidden="true" />
            <span>Exact Calendar Days</span>
          </div>
          <p className="mt-1 truncate text-base font-bold tabular-nums text-[#1F1F1F]">
            {daysText}
          </p>
        </div>

        <div className="min-w-0 rounded-xl bg-[#0B57D0] px-3.5 py-2.5 text-white">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#D3E3FD]">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Target Clearance Date</span>
          </div>
          <p className="mt-1 truncate text-base font-bold tabular-nums text-white">
            {clearance.targetDateFormatted}
          </p>
        </div>
      </div>

      {(clearance.monthlyPayment > 0 || clearance.totalPayable > 0) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-[#D3E3FD] pt-2.5 text-xs text-[#444746]">
          <span>
            Monthly:{" "}
            <strong className="font-semibold tabular-nums text-[#1F1F1F]">
              {formatCurrency(clearance.monthlyPayment, currency)}
            </strong>
          </span>
          {clearance.totalInterest > 0 && (
            <span>
              Total Interest:{" "}
              <strong className="font-semibold tabular-nums text-[#1F1F1F]">
                {formatCurrency(clearance.totalInterest, currency)}
              </strong>
            </span>
          )}
          <span>
            Total:{" "}
            <strong className="font-semibold tabular-nums text-[#1F1F1F]">
              {formatCurrency(clearance.totalPayable, currency)}
            </strong>
          </span>
        </div>
      )}
    </div>
  );
}

export default TimeToClearBanner;
