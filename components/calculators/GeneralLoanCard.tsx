"use client";

import React, { useMemo } from "react";
import { Landmark } from "lucide-react";
import type { CurrencyCode, GeneralLoanState } from "@/lib/types";
import { calculateGeneralLoan, formatCurrency } from "@/lib/financeMath";
import { TimeToClearBanner } from "./TimeToClearBanner";

export interface GeneralLoanCardProps {
  state: GeneralLoanState;
  currency: CurrencyCode;
  onChange: (next: GeneralLoanState) => void;
}

function parseNonNegative(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

const AFFORDABILITY_STYLES: Record<
  "Comfortable" | "Moderate" | "Stretched",
  { bg: string; text: string; border: string }
> = {
  Comfortable: {
    bg: "bg-[#E6F4EA]",
    text: "text-[#137333]",
    border: "border-[#CEEAD6]",
  },
  Moderate: {
    bg: "bg-[#FEF7E0]",
    text: "text-[#B06000]",
    border: "border-[#FDE293]",
  },
  Stretched: {
    bg: "bg-[#FCE8E6]",
    text: "text-[#B3261E]",
    border: "border-[#F2B8B5]",
  },
};

export function GeneralLoanCard({
  state,
  currency,
  onChange,
}: GeneralLoanCardProps) {
  const result = useMemo(() => calculateGeneralLoan(state), [state]);

  const updateField = <K extends keyof GeneralLoanState>(
    key: K,
    raw: string
  ) => {
    onChange({
      ...state,
      [key]: parseNonNegative(raw),
    });
  };

  const badgeStyle = AFFORDABILITY_STYLES[result.affordability];
  const principalWidth = Math.max(0, Math.min(100, result.principalSharePercent));
  const interestWidth = Math.max(0, Math.min(100, result.interestSharePercent));

  return (
    <section
      aria-label="General Loan EMI Calculator"
      className="w-full rounded-3xl border border-[#E1E5EA] bg-white p-4 shadow-2xs sm:p-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E9EEF6] text-[#0B57D0]">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#1F1F1F]">
              General Loan &amp; EMI Planner
            </h2>
            <p className="text-xs text-[#444746]">
              Reducing-balance EMI, interest split &amp; salary affordability
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}
          >
            {result.affordability}
          </span>
          <span className="rounded-full bg-[#F0F4F9] px-3 py-1 text-xs font-semibold tabular-nums text-[#1F1F1F]">
            DTI {result.dtiPercent.toFixed(1)}%
          </span>
        </div>
      </div>

      {/* Inputs */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Loan Principal ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.principal}
            onChange={(e) => updateField("principal", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Annual Interest Rate (%)
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="0.1"
            value={state.annualRate}
            onChange={(e) => updateField("annualRate", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Tenure (Months)
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={state.tenureMonths}
            onChange={(e) => updateField("tenureMonths", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Monthly Salary ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.monthlySalary}
            onChange={(e) => updateField("monthlySalary", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>
      </div>

      {/* EMI & Totals */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#E9EEF6] px-4 py-3">
          <p className="text-xs font-medium text-[#444746]">Monthly EMI</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0B57D0]">
            {formatCurrency(result.emi, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] px-4 py-3">
          <p className="text-xs font-medium text-[#444746]">Total Interest</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.clearance.totalInterest, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] px-4 py-3">
          <p className="text-xs font-medium text-[#444746]">Total Payable</p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.clearance.totalPayable, currency)}
          </p>
        </div>
      </div>

      {/* Principal vs Interest Stacked Progress Bar */}
      <div className="mt-4 rounded-2xl border border-[#E1E5EA] bg-[#F0F4F9]/50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-[#1F1F1F]">
            Principal vs. Interest Breakdown
          </span>
          <span className="tabular-nums text-[#444746]">
            {principalWidth.toFixed(1)}% Principal / {interestWidth.toFixed(1)}% Interest
          </span>
        </div>

        <div
          className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-full bg-[#E1E5EA]"
          role="img"
          aria-label={`Principal ${principalWidth.toFixed(1)}% and Interest ${interestWidth.toFixed(1)}%`}
        >
          <div
            className="h-full bg-[#0B57D0] transition-all duration-300"
            style={{ width: `${principalWidth}%` }}
          />
          <div
            className="h-full bg-[#A8C7FA] transition-all duration-300"
            style={{ width: `${interestWidth}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-[#444746]">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0B57D0]" />
            <span>
              Principal:{" "}
              <strong className="font-semibold tabular-nums text-[#1F1F1F]">
                {formatCurrency(state.principal, currency)}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#A8C7FA]" />
            <span>
              Interest:{" "}
              <strong className="font-semibold tabular-nums text-[#1F1F1F]">
                {formatCurrency(result.clearance.totalInterest, currency)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <TimeToClearBanner
        clearance={result.clearance}
        currency={currency}
        label="Loan Payoff Horizon"
      />
    </section>
  );
}

export default GeneralLoanCard;
