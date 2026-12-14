"use client";

import React, { useEffect, useRef } from "react";
import { Sparkles } from "lucide-react";
import type {
  ChatMessage,
  CostCuttingState,
  FinancialSnapshot,
  ToolId,
} from "@/lib/types";
import EducationLoanCard from "@/components/calculators/EducationLoanCard";
import GeneralLoanCard from "@/components/calculators/GeneralLoanCard";
import DailyLifeCard from "@/components/calculators/DailyLifeCard";
import CurrencyCard from "@/components/calculators/CurrencyCard";
import SalaryCard from "@/components/calculators/SalaryCard";
import DaycareCard from "@/components/calculators/DaycareCard";
import CostCuttingCard from "@/components/calculators/CostCuttingCard";

interface ChatStreamProps {
  messages: ChatMessage[];
  snapshot: FinancialSnapshot;
  isLoading: boolean;
  onUpdateSnapshot: (
    updater: (prev: FinancialSnapshot) => FinancialSnapshot
  ) => void;
  onSwitchTargetLoan: (target: "education-loan" | "general-loan") => void;
}

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#1F1F1F]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderFormattedContent(content: string) {
  const paragraphs = content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs.map((paragraph, idx) => {
    const lines = paragraph.split("\n");
    const isBulletList = lines.every(
      (line) => line.trim().startsWith("- ") || line.trim().startsWith("* ")
    );

    if (isBulletList) {
      return (
        <ul key={idx} className="list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-[#1F1F1F]">
          {lines.map((line, lineIdx) => (
            <li key={lineIdx}>{renderInlineBold(line.trim().slice(2))}</li>
          ))}
        </ul>
      );
    }

    return (
      <p
        key={idx}
        className="whitespace-pre-line text-[15px] leading-relaxed text-[#1F1F1F]"
      >
        {renderInlineBold(paragraph)}
      </p>
    );
  });
}

export default function ChatStream({
  messages,
  snapshot,
  isLoading,
  onUpdateSnapshot,
  onSwitchTargetLoan,
}: ChatStreamProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, isLoading]);

  const renderCalculatorCard = (toolId: ToolId) => {
    switch (toolId) {
      case "education-loan":
        return (
          <EducationLoanCard
            state={snapshot.educationLoan}
            currency={snapshot.currency}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({
                ...prev,
                activeLoan: "education-loan",
                educationLoan: next,
              }))
            }
          />
        );
      case "general-loan":
        return (
          <GeneralLoanCard
            state={snapshot.generalLoan}
            currency={snapshot.currency}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({
                ...prev,
                activeLoan: "general-loan",
                generalLoan: next,
              }))
            }
          />
        );
      case "daily-life":
        return (
          <DailyLifeCard
            state={snapshot.dailyLife}
            currency={snapshot.currency}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({ ...prev, dailyLife: next }))
            }
          />
        );
      case "currency":
        return (
          <CurrencyCard
            state={snapshot.currencyConverter}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({ ...prev, currencyConverter: next }))
            }
          />
        );
      case "salary":
        return (
          <SalaryCard
            state={snapshot.salary}
            currency={snapshot.currency}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({ ...prev, salary: next }))
            }
          />
        );
      case "daycare":
        return (
          <DaycareCard
            state={snapshot.daycare}
            currency={snapshot.currency}
            onChange={(next) =>
              onUpdateSnapshot((prev) => ({ ...prev, daycare: next }))
            }
          />
        );
      case "cost-cutting":
        return (
          <CostCuttingCard
            snapshot={snapshot}
            onChange={(next: CostCuttingState) =>
              onUpdateSnapshot((prev) => ({ ...prev, costCutting: next }))
            }
            onSwitchTargetLoan={onSwitchTargetLoan}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="mx-auto w-full max-w-[820px] space-y-6 px-3 py-4 sm:px-6 sm:py-6">
      {messages.map((msg) => {
        if (msg.role === "user") {
          return (
            <div key={msg.id} className="flex justify-end">
              <div className="max-w-[88%] rounded-3xl rounded-br-md bg-[#E9EEF6] px-4 py-3 text-[15px] leading-relaxed text-[#1F1F1F] sm:max-w-[75%]">
                {msg.content}
              </div>
            </div>
          );
        }

        return (
          <div key={msg.id} className="flex items-start gap-3">
            <div
              aria-hidden="true"
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F4F9] text-[#0B57D0]"
            >
              <Sparkles className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              {msg.content && (
                <div className="space-y-2.5 pt-0.5">
                  {renderFormattedContent(msg.content)}
                </div>
              )}

              {msg.toolId && (
                <div className="w-full">{renderCalculatorCard(msg.toolId)}</div>
              )}
            </div>
          </div>
        );
      })}

      {isLoading && (
        <div className="flex items-start gap-3">
          <div
            aria-hidden="true"
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F4F9] text-[#0B57D0]"
          >
            <Sparkles className="h-4 w-4 animate-pulse" />
          </div>
          <div className="flex-1 space-y-2.5 pt-2">
            <div className="h-3.5 w-3/4 animate-pulse rounded-full bg-[#F0F4F9]" />
            <div className="h-3.5 w-1/2 animate-pulse rounded-full bg-[#E9EEF6]" />
          </div>
        </div>
      )}

      <div ref={bottomRef} className="h-2" />
    </div>
  );
}
