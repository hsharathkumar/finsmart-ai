"use client";

import { Baby, Sparkles } from "lucide-react";
import type { CurrencyCode, DaycareState, DaycareTier } from "@/lib/types";
import {
  CURRENCY_SYMBOLS,
  calculateDaycare,
  formatCurrency,
} from "@/lib/financeMath";
import { TimeToClearBanner } from "@/components/calculators/TimeToClearBanner";

export interface DaycareCardProps {
  state: DaycareState;
  currency: CurrencyCode;
  onChange: (next: DaycareState) => void;
}

const CARE_TIERS: { id: DaycareTier; label: string; factor: string }[] = [
  { id: "home-care", label: "Home Care", factor: "0.85x" },
  { id: "standard", label: "Standard", factor: "1.0x" },
  { id: "premium", label: "Premium", factor: "1.3x" },
];

function parseNonNegative(raw: string): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function DaycareCard({ state, currency, onChange }: DaycareCardProps) {
  const result = calculateDaycare(state);
  const symbol = CURRENCY_SYMBOLS[currency];
  const extraChildren = Math.max(0, state.childrenCount - 1);

  return (
    <section
      aria-label="Daycare & Childcare Cost Estimator"
      className="w-full rounded-3xl bg-white border border-[#E1E3E1] p-4 sm:p-6 shadow-sm space-y-5"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#E9EEF6] text-[#0B57D0] flex items-center justify-center shrink-0">
            <Baby className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-[#1F1F1F]">
              Daycare & Childcare Estimator
            </h3>
            <p className="text-xs sm:text-sm text-[#444746]">
              Sibling discounts, care tiers & childcare savings goal horizon
            </p>
          </div>
        </div>
        <span className="inline-flex items-center rounded-full bg-[#F0F4F9] px-3 py-1 text-xs font-medium text-[#1F1F1F] shrink-0">
          {state.childrenCount} {state.childrenCount === 1 ? "Child" : "Children"}
        </span>
      </div>

      {/* Sibling Discount Highlight Banner */}
      <div
        className={`rounded-2xl px-4 py-3 flex items-center gap-2.5 text-sm ${
          extraChildren > 0
            ? "bg-[#E9EEF6] text-[#0B57D0]"
            : "bg-[#F0F4F9] text-[#444746]"
        }`}
      >
        <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
        {extraChildren > 0 ? (
          <p className="font-medium">
            <span className="font-semibold">15% Sibling Discount Applied:</span>{" "}
            Saving {formatCurrency(result.siblingDiscountAmount, currency)}/mo across{" "}
            {extraChildren} additional{" "}
            {extraChildren === 1 ? "child" : "children"}.
          </p>
        ) : (
          <p>
            Automatic <span className="font-semibold text-[#1F1F1F]">15% sibling discount</span>{" "}
            activates for each additional child (2–5 children).
          </p>
        )}
      </div>

      {/* Care Tier & Children */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label
            htmlFor="daycare-children"
            className="block text-xs font-medium text-[#444746]"
          >
            Number of Children (1–5)
          </label>
          <select
            id="daycare-children"
            value={state.childrenCount}
            onChange={(e) =>
              onChange({
                ...state,
                childrenCount: Math.min(5, Math.max(1, Number(e.target.value) || 1)),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          >
            {[1, 2, 3, 4, 5].map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "Child" : "Children"}
                {count > 1 ? " (15% sibling discount)" : ""}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="block text-xs font-medium text-[#444746]">
            Care Tier
          </span>
          <div
            role="group"
            aria-label="Care Tier"
            className="grid grid-cols-3 gap-2"
          >
            {CARE_TIERS.map((tier) => {
              const active = state.tier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onChange({ ...state, tier: tier.id })}
                  className={`min-h-[44px] text-base rounded-xl px-2 py-1.5 font-medium transition-colors cursor-pointer flex flex-col items-center justify-center leading-tight ${
                    active
                      ? "bg-[#0B57D0] text-white shadow-xs"
                      : "bg-[#F0F4F9] text-[#1F1F1F] hover:bg-[#E9EEF6]"
                  }`}
                >
                  <span className="text-xs sm:text-sm font-semibold">
                    {tier.label}
                  </span>
                  <span
                    className={`text-[10px] ${
                      active ? "text-white/85" : "text-[#444746]"
                    }`}
                  >
                    {tier.factor}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Numeric Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div className="space-y-1.5">
          <label
            htmlFor="daycare-base-cost"
            className="block text-xs font-medium text-[#444746]"
          >
            Base Monthly Cost / Child ({symbol})
          </label>
          <input
            id="daycare-base-cost"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.monthlyBasePerChild === 0 ? "" : state.monthlyBasePerChild}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                monthlyBasePerChild: parseNonNegative(e.target.value),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="daycare-supplies"
            className="block text-xs font-medium text-[#444746]"
          >
            Monthly Supplies ({symbol})
          </label>
          <input
            id="daycare-supplies"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.monthlySupplies === 0 ? "" : state.monthlySupplies}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                monthlySupplies: parseNonNegative(e.target.value),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="daycare-budget"
            className="block text-xs font-medium text-[#444746]"
          >
            Monthly Budget Allocation ({symbol})
          </label>
          <input
            id="daycare-budget"
            type="number"
            inputMode="decimal"
            min={0}
            value={
              state.monthlyBudgetAllocation === 0
                ? ""
                : state.monthlyBudgetAllocation
            }
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                monthlyBudgetAllocation: parseNonNegative(e.target.value),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="daycare-savings-goal"
            className="block text-xs font-medium text-[#444746]"
          >
            Target Childcare Savings Goal ({symbol})
          </label>
          <input
            id="daycare-savings-goal"
            type="number"
            inputMode="decimal"
            min={0}
            value={state.targetSavingsGoal === 0 ? "" : state.targetSavingsGoal}
            placeholder="0"
            onChange={(e) =>
              onChange({
                ...state,
                targetSavingsGoal: parseNonNegative(e.target.value),
              })
            }
            className="w-full min-h-[44px] text-base rounded-xl bg-[#F0F4F9] border border-transparent focus:border-[#0B57D0] focus:bg-white focus:outline-none px-3.5 py-2.5 text-[#1F1F1F] transition-colors"
          />
        </div>
      </div>

      {/* Cost Breakdown Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="rounded-2xl bg-[#F0F4F9] p-3">
          <p className="text-[11px] font-medium text-[#444746]">Tier Subtotal</p>
          <p className="text-base font-semibold text-[#1F1F1F] tabular-nums mt-0.5">
            {formatCurrency(result.baseSubtotal, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] p-3">
          <p className="text-[11px] font-medium text-[#444746]">
            Sibling Discount
          </p>
          <p className="text-base font-semibold text-[#146C2E] tabular-nums mt-0.5">
            -{formatCurrency(result.siblingDiscountAmount, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#E9EEF6] p-3">
          <p className="text-[11px] font-medium text-[#444746]">
            Total Monthly Cost
          </p>
          <p className="text-base font-bold text-[#0B57D0] tabular-nums mt-0.5">
            {formatCurrency(result.totalMonthlyCost, currency)}
          </p>
        </div>

        <div className="rounded-2xl bg-[#F0F4F9] p-3">
          <p className="text-[11px] font-medium text-[#444746]">
            {result.monthlySurplusOrGap >= 0
              ? "Monthly Surplus"
              : "Monthly Shortfall"}
          </p>
          <p
            className={`text-base font-semibold tabular-nums mt-0.5 ${
              result.monthlySurplusOrGap >= 0
                ? "text-[#146C2E]"
                : "text-[#B3261E]"
            }`}
          >
            {result.monthlySurplusOrGap >= 0 ? "+" : ""}
            {formatCurrency(result.monthlySurplusOrGap, currency)}
          </p>
        </div>
      </div>

      {/* Bottom Time-to-Clear Horizon */}
      <TimeToClearBanner
        clearance={result.clearance}
        currency={currency}
        label="Childcare Savings Goal Horizon"
      />
    </section>
  );
}

export default DaycareCard;
