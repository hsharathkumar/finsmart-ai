"use client";

import { Briefcase, PieChart } from "lucide-react";
import type { CurrencyCode, SalaryState } from "@/lib/types";
import {
  CURRENCY_SYMBOLS,
  calculateSalary,
  formatCurrency,
} from "@/lib/financeMath";

export interface SalaryCardProps {
  state: SalaryState;
  currency: CurrencyCode;
  onChange: (next: SalaryState) => void;
}

function parseClamped(raw: string, min: number, max?: number): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed)) return min;
  const floored = Math.max(min, parsed);
  return max !== undefined ? Math.min(max, floored) : floored;
}

export function SalaryCard({ state, currency, onChange }: SalaryCardProps) {
  const result = calculateSalary(state);
  const symbol = CURRENCY_SYMBOLS[currency];

  const takeHomeRatio =
    result.monthlyGross > 0
      ? Math.max(0, Math.min(100, (result.monthlyNet / result.monthlyGross) * 100))
      : 0;
  const taxShare =
    result.monthlyGross > 0 ? (result.monthlyTax / result.monthlyGross) * 100 : 0;
  const retirementShare =
    result.monthlyGross > 0
      ? (result.monthlyRetirement / result.monthlyGross) * 100
      : 0;
  const insuranceShare =
    result.monthlyGross > 0
      ? (result.monthlyInsurance / result.monthlyGross) * 100
      : 0;

  const deductions = [
    {
      label: "Income Tax",
      detail: `${state.taxRatePercent}%`,
      amount: result.monthlyTax,
      dotClass: "bg-[#B3261E]",
    },
    {
      label: "PF / Retirement",
      detail: `${state.retirementPercent}%`,
      amount: result.monthlyRetirement,
      dotClass: "bg-[#0B57D0]",
    },
    {
      label: "Monthly Insurance",
      detail: "Fixed",
      amount: result.monthlyInsurance,
      dotClass: "bg-[#444746]",
    },
  ];

  const budgetBuckets = [
    {
      title: "50% Needs",
      subtitle: "Housing, groceries, utilities, minimum EMIs",
      amount: result.needs50,
      accent: "border-l-4 border-l-[#0B57D0]",
    },
    {
      title: "30% Wants",
      subtitle: "Dining, travel, subscriptions, lifestyle",
      amount: result.wants30,
      accent: "border-l-4 border-l-[#444746]",
    },
    {
      title: "20% Savings & Debt",
      subtitle: "Emergency fund, extra loan payoff, investing",
      amount: result.savings20,
      accent: "border-l-4 border-l-[#146C2E]",
    },
  ];

  return (
    <section
      aria-label="Salary & Take-Home Pay Calculator"
      className="w-full rounded-3xl bg-white border border-[#E1E3E1] p-4 sm:p-6 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E9EEF6] text-[#0B57D0] flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#1F1F1F]">
              Salary & Take-Home Pay
            </h3>
            <p className="text-xs sm:text-sm text-[#444746]">
              Gross-to-net breakdown with 50/30/20 budget targets
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-[#E9EEF6] px-3 py-1 text-xs font-semibold text-[#0B57D0] shrink-0">
          {takeHomeRatio.toFixed(1)}% Net
        </span>
      </div>

      {/* Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label
            htmlFor="salary-annual-gross"
            className="block text-xs font-medium text-[#444746]"
          >
            Annual Gross Salary ({symbol})
          </label>
          <input
            id="salary-annual-gross"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.annualGross === 0 ? "" : state.annualGross}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                annualGross: parseClamped(e.target.value, 0),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="salary-monthly-insurance"
            className="block text-xs font-medium text-[#444746]"
          >
            Monthly Insurance ({symbol})
          </label>
          <input
            id="salary-monthly-insurance"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.monthlyInsurance === 0 ? "" : state.monthlyInsurance}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                monthlyInsurance: parseClamped(e.target.value, 0),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="salary-tax-rate"
            className="block text-xs font-medium text-[#444746]"
          >
            Tax Rate (%)
          </label>
          <input
            id="salary-tax-rate"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="0.5"
            value={state.taxRatePercent === 0 ? "" : state.taxRatePercent}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                taxRatePercent: parseClamped(e.target.value, 0, 100),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="salary-retirement-rate"
            className="block text-xs font-medium text-[#444746]"
          >
            PF / Retirement (%)
          </label>
          <input
            id="salary-retirement-rate"
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="0.5"
            value={state.retirementPercent === 0 ? "" : state.retirementPercent}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                retirementPercent: parseClamped(e.target.value, 0, 100),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>
      </div>

      {/* Take-Home Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#E9EEF6] p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#444746]">
            Monthly Take-Home Net
          </p>
          <p className="text-2xl font-bold text-[#0B57D0] tabular-nums mt-1">
            {formatCurrency(result.monthlyNet, currency)}
          </p>
          <p className="text-xs text-[#444746] mt-1">
            From {formatCurrency(result.monthlyGross, currency)} gross / mo
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[#444746]">
            Annual Take-Home Net
          </p>
          <p className="text-2xl font-bold text-[#1F1F1F] tabular-nums mt-1">
            {formatCurrency(result.annualNet, currency)}
          </p>
          <p className="text-xs text-[#444746] mt-1">
            Total deductions:{" "}
            {formatCurrency(
              Math.max(0, state.annualGross - result.annualNet),
              currency
            )}{" "}
            / yr
          </p>
        </div>
      </div>

      {/* Deduction Breakdown */}
      <div className="rounded-2xl bg-[#F0F4F9] p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-[#444746]">
          <span>Monthly Deduction Breakdown</span>
          <span>Gross: {formatCurrency(result.monthlyGross, currency)}</span>
        </div>

        {/* Visual Split Bar */}
        <div
          className="h-2.5 w-full rounded-full bg-white overflow-hidden flex"
          aria-hidden="true"
        >
          <div
            className="bg-[#146C2E] h-full transition-all"
            style={{ width: `${takeHomeRatio}%` }}
          />
          <div
            className="bg-[#B3261E] h-full transition-all"
            style={{ width: `${Math.min(100 - takeHomeRatio, taxShare)}%` }}
          />
          <div
            className="bg-[#0B57D0] h-full transition-all"
            style={{ width: `${Math.min(100, retirementShare)}%` }}
          />
          <div
            className="bg-[#444746] h-full transition-all"
            style={{ width: `${Math.min(100, insuranceShare)}%` }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {deductions.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${item.dotClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#1F1F1F] truncate">
                    {item.label}
                  </p>
                  <p className="text-[11px] text-[#444746]">{item.detail}</p>
                </div>
              </div>
              <span className="text-sm font-semibold text-[#1F1F1F] tabular-nums shrink-0">
                -{formatCurrency(item.amount, currency)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 50/30/20 Allocation Targets */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-[#0B57D0]" aria-hidden="true" />
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[#444746]">
            50 / 30 / 20 Monthly Allocation Targets
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {budgetBuckets.map((bucket) => (
            <div
              key={bucket.title}
              className={`rounded-2xl bg-[#F0F4F9] p-3.5 ${bucket.accent}`}
            >
              <p className="text-xs font-semibold text-[#1F1F1F]">
                {bucket.title}
              </p>
              <p className="text-lg font-bold text-[#0B57D0] tabular-nums mt-0.5">
                {formatCurrency(bucket.amount, currency)}
              </p>
              <p className="text-[11px] text-[#444746] mt-1 leading-snug">
                {bucket.subtitle}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default SalaryCard;
