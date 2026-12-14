"use client";

import React, { useMemo } from "react";
import { ArrowRight, GraduationCap, TrendingUp, Wallet } from "lucide-react";
import type { CurrencyCode, EducationLoanState } from "@/lib/types";
import { calculateEducationLoan, formatCurrency } from "@/lib/financeMath";
import { TimeToClearBanner } from "./TimeToClearBanner";

export interface EducationLoanCardProps {
  state: EducationLoanState;
  currency: CurrencyCode;
  onChange: (next: EducationLoanState) => void;
}

function parseNonNegative(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function EducationLoanCard({
  state,
  currency,
  onChange,
}: EducationLoanCardProps) {
  const result = useMemo(() => calculateEducationLoan(state), [state]);

  const updateField = <K extends keyof EducationLoanState>(
    key: K,
    raw: string
  ) => {
    onChange({
      ...state,
      [key]: parseNonNegative(raw),
    });
  };

  return (
    <section
      aria-label="Education Loan Calculator"
      className="w-full rounded-3xl border border-[#E1E5EA] bg-white p-4 shadow-2xs sm:p-6"
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E9EEF6] text-[#0B57D0]">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#1F1F1F]">
              Education Loan Planner
            </h2>
            <p className="text-xs text-[#444746]">
              Moratorium accrual, extra-payment acceleration &amp; post-payoff wealth
            </p>
          </div>
        </div>

        <div className="rounded-full bg-[#F0F4F9] px-3 py-1.5 text-xs font-medium text-[#444746]">
          Effective EMI:{" "}
          <span className="font-semibold tabular-nums text-[#0B57D0]">
            {formatCurrency(result.effectiveMonthlyPayment, currency)}
          </span>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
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
            Moratorium / Grace (Months)
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={state.moratoriumMonths}
            onChange={(e) => updateField("moratoriumMonths", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Repayment Tenure (Months)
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
            Extra Monthly Payment ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.extraMonthlyPayment}
            onChange={(e) => updateField("extraMonthlyPayment", e.target.value)}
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

      {/* Post-Moratorium & Base EMI Summary Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#F0F4F9] px-3.5 py-3">
          <p className="text-xs font-medium text-[#444746]">
            Principal After Moratorium
          </p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.effectivePrincipalAfterMoratorium, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F0F4F9] px-3.5 py-3">
          <p className="text-xs font-medium text-[#444746]">Base Monthly EMI</p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.baseEmi, currency)}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F0F4F9] px-3.5 py-3">
          <p className="text-xs font-medium text-[#444746]">
            With Extra Payment
          </p>
          <p className="mt-0.5 text-base font-bold tabular-nums text-[#0B57D0]">
            {formatCurrency(result.effectiveMonthlyPayment, currency)}
          </p>
        </div>
      </div>

      {/* Current Situation vs After Situation Comparison Grid */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {/* Current Situation */}
        <div className="rounded-2xl border border-[#E1E5EA] bg-[#F0F4F9]/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Wallet className="h-4 w-4 text-[#444746]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#1F1F1F]">
                Current Situation
              </h3>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold tabular-nums text-[#444746]">
              DTI {result.currentDtiPercent.toFixed(1)}%
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-[#444746]">Loan Outflow / mo</span>
              <span className="font-semibold tabular-nums text-[#1F1F1F]">
                {formatCurrency(result.effectiveMonthlyPayment, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-[#444746]">Net Free Cash Flow</span>
              <span
                className={`font-bold tabular-nums ${
                  result.currentNetFreeCashFlow < 0
                    ? "text-[#B3261E]"
                    : "text-[#1F1F1F]"
                }`}
              >
                {formatCurrency(result.currentNetFreeCashFlow, currency)}
              </span>
            </div>
          </div>
        </div>

        {/* After Situation */}
        <div className="rounded-2xl border border-[#D3E3FD] bg-[#E9EEF6]/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#0B57D0]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[#1F1F1F]">
                After Clearance
              </h3>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0B57D0] px-2.5 py-0.5 text-xs font-semibold text-white">
              0% Loan DTI
            </span>
          </div>

          <div className="mt-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="text-[#444746]">Post-Clearance Free Cash</span>
              <span className="inline-flex items-center gap-1 font-bold tabular-nums text-[#0B57D0]">
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                {formatCurrency(result.postClearanceNetFreeCashFlow, currency)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="rounded-xl bg-white/90 px-3 py-2">
                <p className="text-[11px] font-medium text-[#444746]">
                  1-Yr Wealth @ 8% APY
                </p>
                <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-[#1F1F1F]">
                  {formatCurrency(result.wealth1Year, currency)}
                </p>
              </div>
              <div className="rounded-xl bg-white/90 px-3 py-2">
                <p className="text-[11px] font-medium text-[#444746]">
                  5-Yr Wealth @ 8% APY
                </p>
                <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-[#0B57D0]">
                  {formatCurrency(result.wealth5Year, currency)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TimeToClearBanner
        clearance={result.clearance}
        currency={currency}
        label="Estimated Loan Clearance"
      />
    </section>
  );
}

export default EducationLoanCard;
