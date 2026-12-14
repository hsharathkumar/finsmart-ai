"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import type { CurrencyCode, ToolId } from "@/lib/types";
import { CALCULATOR_TOOLS } from "./ToolsDrawer";

interface WelcomeHeroProps {
  currency: CurrencyCode;
  seoIntro?: React.ReactNode;
  onSelectTool: (toolId: ToolId) => void;
  onSelectPrompt: (prompt: string) => void;
}

const SAMPLE_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: "Clear education loan faster",
    prompt: "How much faster can I clear my education loan with extra monthly payments?",
  },
  {
    label: "50/30/20 take-home split",
    prompt: "Calculate my monthly net salary and 50/30/20 budget breakdown.",
  },
  {
    label: "Cut monthly expenses",
    prompt: "Which expense cuts will save me the most loan interest?",
  },
  {
    label: "Daycare sibling budget",
    prompt: "Estimate my daycare cost with sibling discount and savings timeline.",
  },
];

export default function WelcomeHero({
  currency,
  seoIntro,
  onSelectTool,
  onSelectPrompt,
}: WelcomeHeroProps) {
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col justify-center px-4 py-6 sm:px-6 sm:py-12">
      {/* Gemini 2026 greeting */}
      <div className="mb-8 space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F0F4F9] px-3.5 py-1.5 text-xs font-medium text-[#0B57D0]">
          <Sparkles className="h-3.5 w-3.5" />
          <span>FinSmart AI • {currency} Workspace</span>
        </div>

        {seoIntro ? (
          <>
            <p className="text-3xl font-semibold tracking-tight text-[#1F1F1F] sm:text-4xl">
              <span className="bg-gradient-to-r from-[#0B57D0] via-[#1B6EF3] to-[#4285F4] bg-clip-text text-transparent">
                Hello,
              </span>{" "}
              let&apos;s plan your money.
            </p>
            <div className="space-y-1.5 pt-1">{seoIntro}</div>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight text-[#1F1F1F] sm:text-4xl">
              <span className="bg-gradient-to-r from-[#0B57D0] via-[#1B6EF3] to-[#4285F4] bg-clip-text text-transparent">
                Hello,
              </span>{" "}
              let&apos;s plan your money.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#444746]">
              Ask a financial question or launch one of 7 live calculators inline to model
              exact payoff dates, cash flow, and wealth projections.
            </p>
          </>
        )}
      </div>

      {/* Quick-select tool chips: horizontally scrollable on mobile, clean grid on sm+ */}
      <div className="mb-8">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#444746]">
          Interactive Calculators
        </h2>
        <div className="no-scrollbar -mx-4 flex snap-x gap-2.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {CALCULATOR_TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => onSelectTool(tool.id)}
                className="group flex min-h-[44px] shrink-0 snap-start items-center gap-3 rounded-2xl border border-[#E3E8EF] bg-[#F0F4F9]/70 px-3.5 py-3 text-left transition-all hover:border-[#D3E3FD] hover:bg-[#E9EEF6] active:scale-[0.99] sm:shrink"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#0B57D0] shadow-xs transition-colors group-hover:bg-[#D3E3FD]">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="min-w-0">
                  <span className="block whitespace-nowrap text-sm font-medium text-[#1F1F1F] sm:whitespace-normal">
                    {tool.label}
                  </span>
                  <span className="hidden text-xs text-[#444746] sm:line-clamp-1">
                    {tool.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sample prompt pills */}
      <div>
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#444746]">
          Try Asking
        </h2>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => onSelectPrompt(item.prompt)}
              className="min-h-[44px] rounded-full border border-[#E3E8EF] bg-white px-4 py-2 text-left text-sm font-medium text-[#1F1F1F] transition-colors hover:border-[#D3E3FD] hover:bg-[#F0F4F9] active:bg-[#E9EEF6]"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
