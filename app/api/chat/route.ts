import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import type {
  ChatApiRequest,
  ChatApiResponse,
  CurrencyCode,
  FinancialSnapshot,
} from "@/lib/types";
import { fetchLiveCurrencyRates } from "@/lib/liveRates";
import {
  calculateCostCutting,
  calculateDailyLife,
  calculateDaycare,
  calculateEducationLoan,
  calculateGeneralLoan,
  calculateSalary,
  convertCurrency,
  detectToolFromMessage,
  formatCurrency,
  generateFallbackReply,
  normalizeSnapshot,
} from "@/lib/financeMath";

function buildDeterministicContext(
  snapshot: FinancialSnapshot,
  rates: Record<CurrencyCode, number>
): string {
  const c = snapshot.currency;
  const fmt = (n: number) => formatCurrency(n, c);

  const edu = calculateEducationLoan(snapshot.educationLoan);
  const gen = calculateGeneralLoan(snapshot.generalLoan);
  const daily = calculateDailyLife(snapshot.dailyLife);
  const salary = calculateSalary(snapshot.salary);
  const daycare = calculateDaycare(snapshot.daycare);
  const cuts = calculateCostCutting(snapshot);
  const fxConverted = convertCurrency(
    snapshot.currencyConverter.amount,
    snapshot.currencyConverter.from,
    snapshot.currencyConverter.to,
    rates
  );
  const fxUnit = convertCurrency(
    1,
    snapshot.currencyConverter.from,
    snapshot.currencyConverter.to,
    rates
  );

  return [
    `Active Display Currency: ${c}`,
    `Education Loan: Principal ${fmt(snapshot.educationLoan.principal)}, Rate ${snapshot.educationLoan.annualRate}%, Moratorium ${snapshot.educationLoan.moratoriumMonths}mo, Payment ${fmt(edu.effectiveMonthlyPayment)}/mo, DTI ${edu.currentDtiPercent}%, Clearance ${edu.clearance.months}mo (${edu.clearance.days} days, ${edu.clearance.targetDateFormatted}), 1Y Wealth ${fmt(edu.wealth1Year)}, 5Y Wealth ${fmt(edu.wealth5Year)}.`,
    `General Loan: Principal ${fmt(snapshot.generalLoan.principal)}, Rate ${snapshot.generalLoan.annualRate}%, Tenure ${snapshot.generalLoan.tenureMonths}mo, EMI ${fmt(gen.emi)}/mo, DTI ${gen.dtiPercent}% (${gen.affordability}), Clearance ${gen.clearance.months}mo (${gen.clearance.days} days, ${gen.clearance.targetDateFormatted}).`,
    `Daily Life (${snapshot.dailyLife.mode}): Salary ${fmt(snapshot.dailyLife.monthlySalary)}, Expenses ${fmt(daily.totalExpenses)}/mo (${fmt(daily.dailyBurnRate)}/day), Surplus ${fmt(daily.monthlySurplus)}/mo, Target ${fmt(snapshot.dailyLife.pendingTabOrBuffer)}, Horizon ${daily.clearance.isFeasible ? `${daily.clearance.months}mo (${daily.clearance.days} days, ${daily.clearance.targetDateFormatted})` : "Unfeasible (no surplus)"}.`,
    `Currency Converter: ${formatCurrency(snapshot.currencyConverter.amount, snapshot.currencyConverter.from)} = ${formatCurrency(fxConverted, snapshot.currencyConverter.to)} (Live rate: 1 ${snapshot.currencyConverter.from} = ${fxUnit} ${snapshot.currencyConverter.to}).`,
    `Salary: Gross ${fmt(snapshot.salary.annualGross)}/yr, Net ${fmt(salary.monthlyNet)}/mo (${fmt(salary.annualNet)}/yr), 50/30/20 = ${fmt(salary.needs50)} / ${fmt(salary.wants30)} / ${fmt(salary.savings20)}.`,
    `Daycare: ${snapshot.daycare.childrenCount} child(ren), ${snapshot.daycare.tier} tier, Sibling Discount ${fmt(daycare.siblingDiscountAmount)}, Total ${fmt(daycare.totalMonthlyCost)}/mo vs Budget ${fmt(snapshot.daycare.monthlyBudgetAllocation)}, Surplus/Gap ${fmt(daycare.monthlySurplusOrGap)}/mo, Savings Goal ${fmt(snapshot.daycare.targetSavingsGoal)} (${daycare.clearance.isFeasible ? `${daycare.clearance.months}mo, ${daycare.clearance.targetDateFormatted}` : "Unfeasible"}).`,
    `Cost Cutting (${snapshot.costCutting.targetLoan}): Saving ${fmt(cuts.totalMonthlySavings)}/mo (${fmt(cuts.totalAnnualSavings)}/yr), Clears ${cuts.monthsSaved}mo (${cuts.daysSaved} days) sooner on ${cuts.acceleratedClearance.targetDateFormatted}, Interest Saved ${fmt(cuts.interestSaved)}.`,
  ].join("\n");
}

export async function POST(request: Request) {
  let body: Partial<ChatApiRequest> | null = null;
  try {
    body = (await request.json()) as Partial<ChatApiRequest>;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const message = typeof body?.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { error: "A non-empty message string is required." },
      { status: 400 }
    );
  }

  const snapshot: FinancialSnapshot = normalizeSnapshot(body?.financialSnapshot);

  const detectedTool = detectToolFromMessage(message);
  const liveRates = await fetchLiveCurrencyRates();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    const fallback = generateFallbackReply(message, snapshot, liveRates.rates);
    return NextResponse.json<ChatApiResponse>(fallback, { status: 200 });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const deterministicSummary = buildDeterministicContext(
      snapshot,
      liveRates.rates
    );
    const promptContents = `User message: ${message}\n\nVerified live financial snapshot & deterministic calculations:\n${deterministicSummary}`;
    const config = {
      systemInstruction:
        "You are FinSmart AI, a concise, accurate personal finance copilot. Always ground your response in the verified deterministic numbers provided in the prompt rather than inventing new math. Keep answers clear, actionable, and under 130 words. Do not use markdown tables; short bullet points or 1-2 crisp paragraphs work best on mobile.",
      temperature: 0.35,
      maxOutputTokens: 400,
    };

    let replyText: string | undefined;
    for (const model of ["gemini-2.5-flash", "gemini-3.5-flash-lite"]) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: promptContents,
          config,
        });
        const candidate = response.text?.trim();
        if (candidate) {
          replyText = candidate;
          break;
        }
      } catch {
        // Try next available Gemini Flash model, then deterministic fallback
      }
    }

    if (!replyText) {
      const fallback = generateFallbackReply(message, snapshot, liveRates.rates);
      return NextResponse.json<ChatApiResponse>(fallback, { status: 200 });
    }

    return NextResponse.json<ChatApiResponse>(
      {
        reply: replyText,
        detectedTool,
      },
      { status: 200 }
    );
  } catch {
    const fallback = generateFallbackReply(message, snapshot, liveRates.rates);
    return NextResponse.json<ChatApiResponse>(fallback, { status: 200 });
  }
}
