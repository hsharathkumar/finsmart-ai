"use client";

import React, { useEffect } from "react";
import {
  ArrowLeftRight,
  Baby,
  Banknote,
  GraduationCap,
  Landmark,
  Scissors,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import type { ToolId } from "@/lib/types";

export interface CalculatorToolMeta {
  id: ToolId;
  label: string;
  description: string;
  prompt: string;
  icon: LucideIcon;
}

export const CALCULATOR_TOOLS: CalculatorToolMeta[] = [
  {
    id: "education-loan",
    label: "Education Loan",
    description: "Moratorium interest, DTI & 5-year wealth projection",
    prompt: "Analyze my education loan payoff and 5-year post-clearance wealth.",
    icon: GraduationCap,
  },
  {
    id: "general-loan",
    label: "General Loan",
    description: "Reducing-balance EMI, affordability & payoff date",
    prompt: "Calculate my general loan EMI and salary affordability.",
    icon: Landmark,
  },
  {
    id: "daily-life",
    label: "Daily Life",
    description: "Monthly burn rate, surplus & tab/buffer timeline",
    prompt: "Review my daily living expenses, burn rate, and cash buffer timeline.",
    icon: Wallet,
  },
  {
    id: "currency",
    label: "Currency",
    description: "Instant 8-currency FX converter & rate grid",
    prompt: "Open the multi-currency converter for my current amount.",
    icon: ArrowLeftRight,
  },
  {
    id: "salary",
    label: "Salary",
    description: "Gross-to-net take-home & 50/30/20 allocation",
    prompt: "Break down my take-home salary and 50/30/20 budget targets.",
    icon: Banknote,
  },
  {
    id: "daycare",
    label: "Daycare",
    description: "Sibling discounts, care tiers & savings goal",
    prompt: "Estimate my monthly daycare costs with sibling discount.",
    icon: Baby,
  },
  {
    id: "cost-cutting",
    label: "Cost Cutting",
    description: "Toggle expense cuts to clear loans months sooner",
    prompt: "Show how cutting monthly expenses accelerates my loan clearance.",
    icon: Scissors,
  },
];

interface ToolsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTool: (toolId: ToolId) => void;
}

export default function ToolsDrawer({
  isOpen,
  onClose,
  onSelectTool,
}: ToolsDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop click-to-close */}
      <div
        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] md:bg-transparent md:backdrop-blur-none"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Responsive bottom-sheet on mobile, popover on desktop */}
      <div
        role="dialog"
        aria-label="Financial Calculators"
        className="fixed inset-x-0 bottom-0 z-50 rounded-t-[28px] border-t border-[#E3E8EF] bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-2xl md:absolute md:inset-x-auto md:bottom-full md:left-0 md:mb-3 md:w-[400px] md:rounded-3xl md:border md:p-3 md:shadow-xl"
      >
        {/* Mobile drag handle */}
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#D3E3FD] md:hidden" />

        <div className="mb-2 flex items-center justify-between px-2">
          <div>
            <h2 className="text-sm font-semibold text-[#1F1F1F]">
              Financial Calculators
            </h2>
            <p className="text-xs text-[#444746]">
              Insert an interactive tool into your conversation
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close calculators menu"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[#444746] transition-colors hover:bg-[#E9EEF6] active:bg-[#D3E3FD]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="scroll-touch grid max-h-[60dvh] grid-cols-1 gap-1 overflow-y-auto pr-1 md:max-h-[420px]">
          {CALCULATOR_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  onSelectTool(tool.id);
                  onClose();
                }}
                className="group flex min-h-[44px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-[#F0F4F9] active:bg-[#E9EEF6]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F4F9] text-[#0B57D0] transition-colors group-hover:bg-[#D3E3FD]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-[#1F1F1F]">
                    {tool.label}
                  </span>
                  <span className="block truncate text-xs text-[#444746]">
                    {tool.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
