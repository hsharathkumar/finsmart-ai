"use client";

import { useState } from "react";
import { Check, Plus, Scissors, Sparkles, Trash2 } from "lucide-react";
import type {
  CostCutItem,
  CostCuttingState,
  FinancialSnapshot,
} from "@/lib/types";
import {
  CURRENCY_SYMBOLS,
  calculateCostCutting,
  formatCurrency,
} from "@/lib/financeMath";

export interface CostCuttingCardProps {
  snapshot: FinancialSnapshot;
  onChange: (next: CostCuttingState) => void;
  onSwitchTargetLoan?: (target: "education-loan" | "general-loan") => void;
}

function formatSavedSpan(months: number, days: number): string {
  const mLabel = `${months} ${months === 1 ? "month" : "months"}`;
  const dLabel = `${days} ${days === 1 ? "day" : "days"}`;
  return `${mLabel} & ${dLabel}`;
}

export function CostCuttingCard({
  snapshot,
  onChange,
  onSwitchTargetLoan,
}: CostCuttingCardProps) {
  const { costCutting, currency } = snapshot;
  const result = calculateCostCutting(snapshot);
  const symbol = CURRENCY_SYMBOLS[currency];

  const [newLabel, setNewLabel] = useState("");
  const [newAmount, setNewAmount] = useState("");

  const handleSelectTarget = (target: "education-loan" | "general-loan") => {
    onChange({
      ...costCutting,
      targetLoan: target,
    });
    onSwitchTargetLoan?.(target);
  };

  const handleToggleItem = (id: string) => {
    onChange({
      ...costCutting,
      items: costCutting.items.map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    });
  };

  const handleUpdateAmount = (id: string, raw: string) => {
    const parsed = Number(raw);
    const amount = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
    onChange({
      ...costCutting,
      items: costCutting.items.map((item) =>
        item.id === id ? { ...item, monthlyAmount: amount } : item
      ),
    });
  };

  const handleRemoveItem = (id: string) => {
    onChange({
      ...costCutting,
      items: costCutting.items.filter((item) => item.id !== id),
    });
  };

  const handleAddCustomCut = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newLabel.trim();
    const parsed = Number(newAmount);
    if (!trimmed || !Number.isFinite(parsed) || parsed <= 0) return;

    const customItem: CostCutItem = {
      id: `custom-${Date.now()}`,
      label: trimmed,
      monthlyAmount: parsed,
      enabled: true,
    };

    onChange({
      ...costCutting,
      items: [...costCutting.items, customItem],
    });
    setNewLabel("");
    setNewAmount("");
  };

  const enabledCount = costCutting.items.filter((i) => i.enabled).length;
  const hasSavingsTime = result.monthsSaved > 0 || result.daysSaved > 0;

  return (
    <section
      aria-label="Cost Cutting & Loan Acceleration"
      className="w-full rounded-3xl bg-white border border-[#E1E3E1] p-4 sm:p-6 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E9EEF6] text-[#0B57D0] flex items-center justify-center shrink-0">
            <Scissors className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#1F1F1F]">
              Cost Cutting & Loan Accelerator
            </h3>
            <p className="text-xs sm:text-sm text-[#444746]">
              Redirect monthly expense trims straight into your active loan
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-[#F0F4F9] px-3 py-1 text-xs font-medium text-[#444746] shrink-0">
          {enabledCount}/{costCutting.items.length} active
        </span>
      </div>

      {/* Target Loan Selector */}
      <div className="space-y-1.5">
        <span className="block text-xs font-medium text-[#444746]">
          Target Loan to Accelerate
        </span>
        <div
          role="group"
          aria-label="Target Loan"
          className="grid grid-cols-2 gap-2.5"
        >
          {(
            [
              { id: "education-loan", label: "Education Loan" },
              { id: "general-loan", label: "General Loan" },
            ] as const
          ).map((option) => {
            const active = costCutting.targetLoan === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectTarget(option.id)}
                className={`min-h-[44px] text-base rounded-xl px-3.5 py-2 font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0B57D0] text-white shadow-xs"
                    : "bg-[#F0F4F9] text-[#1F1F1F] hover:bg-[#E9EEF6]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Toggleable Expense Cut List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-[#444746]">
            Expense Cuts (Toggle or Adjust)
          </h4>
          <span className="text-xs text-[#444746]">Monthly ({symbol})</span>
        </div>

        <div className="space-y-2">
          {costCutting.items.map((item) => (
            <div
              key={item.id}
              className={`rounded-2xl border p-2.5 sm:p-3 flex flex-wrap sm:flex-nowrap items-center gap-2.5 transition-colors ${
                item.enabled
                  ? "bg-[#E9EEF6] border-[#0B57D0]/30"
                  : "bg-[#F0F4F9] border-transparent"
              }`}
            >
              <button
                type="button"
                role="switch"
                aria-checked={item.enabled}
                onClick={() => handleToggleItem(item.id)}
                className="min-h-[44px] flex-1 flex items-center gap-3 text-left px-1 cursor-pointer min-w-[160px]"
              >
                <span
                  className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    item.enabled
                      ? "bg-[#0B57D0] text-white"
                      : "bg-white border border-[#C4C7C5] text-transparent"
                  }`}
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                </span>
                <span
                  className={`text-sm sm:text-base font-medium ${
                    item.enabled ? "text-[#1F1F1F]" : "text-[#444746]"
                  }`}
                >
                  {item.label}
                </span>
              </button>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <div className="relative w-32 sm:w-28">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[#444746]">
                    {symbol}
                  </span>
                  <input
                    type="number"
                    inputMode="decimal"
                    min={0}
                    aria-label={`${item.label} monthly savings`}
                    value={item.monthlyAmount === 0 ? "" : item.monthlyAmount}
                    placeholder="0"
                    onChange={(e) => handleUpdateAmount(item.id, e.target.value)}
                    className="w-full min-h-[44px] text-base rounded-xl bg-white border border-[#E1E3E1] focus:border-[#0B57D0] focus:outline-none pl-7 pr-2.5 py-2 text-right font-medium text-[#1F1F1F] tabular-nums"
                  />
                </div>
                {costCutting.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    aria-label={`Remove ${item.label}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white/80 hover:bg-white text-[#444746] hover:text-[#B3261E] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Custom Cut */}
        <form
          onSubmit={handleAddCustomCut}
          className="pt-1 grid grid-cols-1 sm:grid-cols-[1fr_130px_auto] gap-2"
        >
          <input
            type="text"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Add custom cut (e.g. Dining out)"
            aria-label="Custom expense cut label"
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2 text-[#1F1F1F] transition-colors"
          />
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={newAmount}
            onChange={(e) => setNewAmount(e.target.value)}
            placeholder={`Amt (${symbol})`}
            aria-label="Custom expense cut monthly amount"
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2 text-[#1F1F1F] transition-colors"
          />
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#E9EEF6] hover:bg-[#D3E3FD] text-[#0B57D0] font-semibold px-4 py-2 text-sm flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Add Cut
          </button>
        </form>
      </div>

      {/* Savings Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div className="rounded-2xl bg-[#F0F4F9] p-3.5">
          <p className="text-xs font-medium text-[#444746]">Monthly Savings</p>
          <p className="text-xl font-bold text-[#1F1F1F] tabular-nums mt-0.5">
            {formatCurrency(result.totalMonthlySavings, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] p-3.5">
          <p className="text-xs font-medium text-[#444746]">Annual Savings</p>
          <p className="text-xl font-bold text-[#1F1F1F] tabular-nums mt-0.5">
            {formatCurrency(result.totalAnnualSavings, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] p-3.5">
          <p className="text-xs font-medium text-[#444746]">Interest Saved</p>
          <p className="text-xl font-bold text-[#146C2E] tabular-nums mt-0.5">
            {formatCurrency(result.interestSaved, currency)}
          </p>
        </div>
      </div>

      {/* Prominent Months & Days Sooner Banner */}
      <div className="rounded-2xl bg-[#E9EEF6] border border-[#0B57D0]/20 p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div className="flex items-center gap-2 text-[#0B57D0]">
            <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold uppercase tracking-wide">
              Accelerated Payoff Impact
            </span>
          </div>
          <span className="text-xs font-medium text-[#444746]">
            {costCutting.targetLoan === "education-loan"
              ? "Education Loan"
              : "General Loan"}
          </span>
        </div>

        <div>
          {!result.acceleratedClearance.isFeasible ? (
            <p className="text-sm font-medium text-[#B3261E]">
              {result.acceleratedClearance.warning ??
                "Current monthly payment does not cover accruing interest."}
            </p>
          ) : hasSavingsTime ? (
            <p className="text-xl sm:text-2xl font-bold text-[#0B57D0]">
              Clears {formatSavedSpan(result.monthsSaved, result.daysSaved)} sooner
            </p>
          ) : (
            <p className="text-base font-semibold text-[#1F1F1F]">
              Toggle on an expense cut above to see how much sooner your loan clears.
            </p>
          )}
        </div>

        {/* Baseline vs Accelerated Date Comparison */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <div className="rounded-xl bg-white px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[#444746]">
              Baseline Payoff Date
            </p>
            <p className="text-sm font-semibold text-[#1F1F1F] mt-0.5">
              {result.baselineClearance.isFeasible
                ? result.baselineClearance.targetDateFormatted
                : "Not feasible"}
            </p>
            {result.baselineClearance.isFeasible && (
              <p className="text-xs text-[#444746]">
                {result.baselineClearance.months} mo ·{" "}
                {result.baselineClearance.days} days from today
              </p>
            )}
          </div>

          <div className="rounded-xl bg-white px-3.5 py-2.5 ring-1 ring-[#0B57D0]/30">
            <p className="text-[11px] font-medium uppercase tracking-wide text-[#0B57D0]">
              Accelerated Payoff Date
            </p>
            <p className="text-sm font-bold text-[#0B57D0] mt-0.5">
              {result.acceleratedClearance.isFeasible
                ? result.acceleratedClearance.targetDateFormatted
                : "Not feasible"}
            </p>
            {result.acceleratedClearance.isFeasible && (
              <p className="text-xs text-[#444746]">
                {result.acceleratedClearance.months} mo ·{" "}
                {result.acceleratedClearance.days} days from today
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CostCuttingCard;
