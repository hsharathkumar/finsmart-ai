"use client";

import React from "react";
import {
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
  TrendingUp,
  X,
} from "lucide-react";
import type { CurrencyCode, FinancialSnapshot, ToolId } from "@/lib/types";
import { formatCurrency } from "@/lib/financeMath";
import { CALCULATOR_TOOLS } from "./ToolsDrawer";

const CURRENCIES: CurrencyCode[] = [
  "USD",
  "INR",
  "EUR",
  "GBP",
  "AED",
  "JPY",
  "CAD",
  "AUD",
];

interface SidebarRailProps {
  isOpenMobile: boolean;
  isCollapsedDesktop: boolean;
  onCloseMobile: () => void;
  onToggleDesktop: () => void;
  onNewChat: () => void;
  onSelectTool: (toolId: ToolId) => void;
  activeTool: ToolId | null;
  snapshot: FinancialSnapshot;
  onCurrencyChange: (currency: CurrencyCode) => void;
}

export default function SidebarRail({
  isOpenMobile,
  isCollapsedDesktop,
  onCloseMobile,
  onToggleDesktop,
  onNewChat,
  onSelectTool,
  activeTool,
  snapshot,
  onCurrencyChange,
}: SidebarRailProps) {
  const activeLoanPrincipal =
    snapshot.activeLoan === "education-loan"
      ? snapshot.educationLoan.principal
      : snapshot.generalLoan.principal;

  const activeLoanLabel =
    snapshot.activeLoan === "education-loan" ? "Edu Loan" : "General Loan";

  const enabledCuts = snapshot.costCutting.items
    .filter((item) => item.enabled)
    .reduce((sum, item) => sum + item.monthlyAmount, 0);

  return (
    <>
      {/* Mobile backdrop tap-to-close */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px] md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Slide-over drawer on mobile (<768px), collapsible rail on desktop (>=768px) */}
      <aside
        aria-label="Workspace Navigation"
        className={[
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#E3E8EF] bg-[#F0F4F9] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] transition-all duration-200 ease-out md:static md:z-auto",
          isOpenMobile ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          isCollapsedDesktop ? "w-[280px] md:w-[76px]" : "w-[280px] md:w-[272px]",
        ].join(" ")}
      >
        {/* Rail Header */}
        <div className="flex items-center justify-between px-3 py-3">
          {!isCollapsedDesktop && (
            <span className="px-2 text-sm font-semibold tracking-tight text-[#1F1F1F]">
              FinSmart AI
            </span>
          )}

          {/* Desktop collapse toggle */}
          <button
            type="button"
            onClick={onToggleDesktop}
            aria-label={isCollapsedDesktop ? "Expand sidebar" : "Collapse sidebar"}
            title={isCollapsedDesktop ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#444746] transition-colors hover:bg-[#E9EEF6] active:bg-[#D3E3FD] md:flex"
          >
            {isCollapsedDesktop ? (
              <PanelLeftOpen className="h-5 w-5" />
            ) : (
              <PanelLeftClose className="h-5 w-5" />
            )}
          </button>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#444746] transition-colors hover:bg-[#E9EEF6] active:bg-[#D3E3FD] md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            title="New Chat"
            className={[
              "flex min-h-[44px] w-full items-center gap-3 rounded-full bg-[#E9EEF6] px-3.5 text-sm font-medium text-[#1F1F1F] transition-colors hover:bg-[#D3E3FD] active:scale-[0.99]",
              isCollapsedDesktop ? "md:justify-center md:px-0" : "",
            ].join(" ")}
          >
            <SquarePen className="h-4.5 w-4.5 shrink-0 text-[#0B57D0]" />
            <span className={isCollapsedDesktop ? "md:hidden" : ""}>
              New Chat
            </span>
          </button>
        </div>

        {/* Quick Tool Launch List */}
        <div className="scroll-touch flex-1 overflow-y-auto px-3 py-1">
          <p
            className={[
              "mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#444746]",
              isCollapsedDesktop ? "md:hidden" : "",
            ].join(" ")}
          >
            Calculators
          </p>
          <nav className="space-y-1">
            {CALCULATOR_TOOLS.map((tool) => {
              const Icon = tool.icon;
              const isActive = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => {
                    onSelectTool(tool.id);
                    onCloseMobile();
                  }}
                  title={tool.label}
                  className={[
                    "flex min-h-[44px] w-full items-center gap-3 rounded-full px-3 text-left text-sm font-medium transition-colors",
                    isCollapsedDesktop ? "md:justify-center md:px-0" : "",
                    isActive
                      ? "bg-[#D3E3FD] text-[#0B57D0]"
                      : "text-[#1F1F1F] hover:bg-[#E9EEF6]",
                  ].join(" ")}
                >
                  <Icon
                    className={[
                      "h-4.5 w-4.5 shrink-0",
                      isActive ? "text-[#0B57D0]" : "text-[#444746]",
                    ].join(" ")}
                  />
                  <span
                    className={[
                      "truncate",
                      isCollapsedDesktop ? "md:hidden" : "",
                    ].join(" ")}
                  >
                    {tool.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Currency Switcher & Live Snapshot Pill */}
        <div
          className={[
            "mt-auto space-y-3 border-t border-[#E3E8EF] p-3",
            isCollapsedDesktop ? "md:hidden" : "",
          ].join(" ")}
        >
          <div>
            <label
              htmlFor="sidebar-currency-select"
              className="mb-1 block px-1 text-[11px] font-semibold uppercase tracking-wider text-[#444746]"
            >
              Active Currency
            </label>
            <select
              id="sidebar-currency-select"
              value={snapshot.currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="min-h-[44px] w-full rounded-2xl border border-[#D3E3FD] bg-white px-3 text-base font-medium text-[#1F1F1F] outline-none transition-colors focus:border-[#0B57D0]"
            >
              {CURRENCIES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-white p-3 shadow-xs">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#0B57D0]">
              <TrendingUp className="h-3.5 w-3.5" />
              <span>Live Snapshot</span>
            </div>
            <div className="space-y-1 text-xs text-[#444746]">
              <div className="flex items-center justify-between">
                <span>Monthly Salary</span>
                <span className="font-mono font-medium text-[#1F1F1F]">
                  {formatCurrency(snapshot.dailyLife.monthlySalary, snapshot.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>{activeLoanLabel}</span>
                <span className="font-mono font-medium text-[#1F1F1F]">
                  {formatCurrency(activeLoanPrincipal, snapshot.currency)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Active Cuts</span>
                <span className="font-mono font-medium text-[#0B57D0]">
                  +{formatCurrency(enabledCuts, snapshot.currency)}/mo
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
