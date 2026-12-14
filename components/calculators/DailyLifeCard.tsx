"use client";

import React, { useMemo } from "react";
import { Flame, Receipt, ShieldCheck, Wallet } from "lucide-react";
import type { CurrencyCode, DailyLifeState } from "@/lib/types";
import { calculateDailyLife, formatCurrency } from "@/lib/financeMath";
import { TimeToClearBanner } from "./TimeToClearBanner";

export interface DailyLifeCardProps {
  state: DailyLifeState;
  currency: CurrencyCode;
  onChange: (next: DailyLifeState) => void;
}

function parseNonNegative(value: string): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export function DailyLifeCard({
  state,
  currency,
  onChange,
}: DailyLifeCardProps) {
  const result = useMemo(() => calculateDailyLife(state), [state]);

  const updateNumberField = (
    key: Exclude<keyof DailyLifeState, "mode">,
    raw: string
  ) => {
    onChange({
      ...state,
      [key]: parseNonNegative(raw),
    });
  };

  const setMode = (mode: DailyLifeState["mode"]) => {
    if (state.mode !== mode) {
      onChange({ ...state, mode });
    }
  };

  const expenseRatio =
    state.monthlySalary > 0
      ? Math.min(100, (result.totalExpenses / state.monthlySalary) * 100)
      : 0;

  return (
    <section
      aria-label="Daily Life Expense & Buffer Calculator"
      className="w-full rounded-3xl border border-[#E1E5EA] bg-white p-4 shadow-2xs sm:p-6"
    >
      {/* Header & Mode Toggle */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E9EEF6] text-[#0B57D0]">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#1F1F1F]">
              Daily Life &amp; Cash-Flow Tracker
            </h2>
            <p className="text-xs text-[#444746]">
              Track daily burn rate, monthly surplus &amp; tab/buffer clearance
            </p>
          </div>
        </div>

        {/* Mode Toggle */}
        <div
          role="group"
          aria-label="Calculation mode"
          className="grid grid-cols-2 rounded-2xl bg-[#F0F4F9] p-1"
        >
          <button
            type="button"
            onClick={() => setMode("clear-tab")}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition ${
              state.mode === "clear-tab"
                ? "bg-[#0B57D0] text-white shadow-2xs"
                : "text-[#444746] hover:text-[#1F1F1F]"
            }`}
          >
            <Receipt className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Clear Tab</span>
          </button>

          <button
            type="button"
            onClick={() => setMode("build-buffer")}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-semibold transition ${
              state.mode === "build-buffer"
                ? "bg-[#0B57D0] text-white shadow-2xs"
                : "text-[#444746] hover:text-[#1F1F1F]"
            }`}
          >
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Build Buffer</span>
          </button>
        </div>
      </div>

      {/* Inputs Grid */}
      <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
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
            onChange={(e) => updateNumberField("monthlySalary", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Rent / Housing ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.rent}
            onChange={(e) => updateNumberField("rent", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Groceries ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.groceries}
            onChange={(e) => updateNumberField("groceries", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Utilities ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.utilities}
            onChange={(e) => updateNumberField("utilities", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            Transport ({currency})
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.transport}
            onChange={(e) => updateNumberField("transport", e.target.value)}
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-xs font-medium text-[#444746]">
            {state.mode === "clear-tab"
              ? `Pending Tab (${currency})`
              : `Target Buffer (${currency})`}
          </span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            step="any"
            value={state.pendingTabOrBuffer}
            onChange={(e) =>
              updateNumberField("pendingTabOrBuffer", e.target.value)
            }
            className="min-h-[44px] w-full min-w-0 rounded-xl border border-[#D7DCE3] bg-[#F0F4F9] px-3.5 py-2 text-base font-medium tabular-nums text-[#1F1F1F] outline-none transition focus:border-[#0B57D0] focus:bg-white focus:ring-2 focus:ring-[#0B57D0]/20"
          />
        </label>
      </div>

      {/* Key Metrics */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <div className="rounded-2xl bg-[#F0F4F9] px-4 py-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#444746]">
            <Flame className="h-3.5 w-3.5 text-[#0B57D0]" aria-hidden="true" />
            <span>Daily Burn Rate</span>
          </div>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.dailyBurnRate, currency)}
            <span className="text-xs font-normal text-[#444746]"> / day</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] px-4 py-3">
          <p className="text-xs font-medium text-[#444746]">
            Total Monthly Expenses
          </p>
          <p className="mt-0.5 text-lg font-bold tabular-nums text-[#1F1F1F]">
            {formatCurrency(result.totalExpenses, currency)}
          </p>
        </div>

        <div
          className={`rounded-2xl px-4 py-3 ${
            result.monthlySurplus > 0 ? "bg-[#E9EEF6]" : "bg-[#FCE8E6]"
          }`}
        >
          <p className="text-xs font-medium text-[#444746]">Monthly Surplus</p>
          <p
            className={`mt-0.5 text-lg font-bold tabular-nums ${
              result.monthlySurplus > 0 ? "text-[#0B57D0]" : "text-[#B3261E]"
            }`}
          >
            {formatCurrency(result.monthlySurplus, currency)}
          </p>
        </div>
      </div>

      {/* Expense-to-Salary Allocation Bar */}
      <div className="mt-4 rounded-2xl border border-[#E1E5EA] bg-[#F0F4F9]/50 px-4 py-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-[#444746]">
            Monthly Expense Share of Salary
          </span>
          <span className="font-semibold tabular-nums text-[#1F1F1F]">
            {expenseRatio.toFixed(1)}%
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#E1E5EA]">
          <div
            className={`h-full transition-all duration-300 ${
              result.monthlySurplus <= 0 ? "bg-[#B3261E]" : "bg-[#0B57D0]"
            }`}
            style={{ width: `${expenseRatio}%` }}
          />
        </div>
      </div>

      <TimeToClearBanner
        clearance={result.clearance}
        currency={currency}
        label={
          state.mode === "clear-tab"
            ? "Time to Clear Pending Tab"
            : "Time to Reach Target Buffer"
        }
      />
    </section>
  );
}

export default DailyLifeCard;
