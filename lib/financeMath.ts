import type {
  ClearanceResult,
  CostCuttingState,
  CurrencyCode,
  DailyLifeState,
  DaycareState,
  DaycareTier,
  EducationLoanState,
  FinancialSnapshot,
  GeneralLoanState,
  SalaryState,
  ToolId,
} from "./types";

export const CURRENCY_RATES_USD: Record<CurrencyCode, number> = {
  USD: 1,
  INR: 92.5534,
  EUR: 0.9269,
  GBP: 0.774,
  AED: 3.6725,
  JPY: 161.4003,
  CAD: 1.4375,
  AUD: 1.5328,
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: "$",
  INR: "₹",
  EUR: "€",
  GBP: "£",
  AED: "د.إ",
  JPY: "¥",
  CAD: "CA$",
  AUD: "A$",
};

const DAYCARE_TIER_MULTIPLIERS: Record<DaycareTier, number> = {
  "home-care": 0.85,
  standard: 1.0,
  premium: 1.3,
};

export const DEFAULT_SNAPSHOT: FinancialSnapshot = {
  currency: "USD",
  activeLoan: "education-loan",
  educationLoan: {
    principal: 35000,
    annualRate: 6.5,
    moratoriumMonths: 6,
    tenureMonths: 84,
    extraMonthlyPayment: 150,
    monthlySalary: 5200,
  },
  generalLoan: {
    principal: 15000,
    annualRate: 9.5,
    tenureMonths: 36,
    monthlySalary: 5200,
  },
  dailyLife: {
    monthlySalary: 5200,
    rent: 1650,
    groceries: 550,
    utilities: 220,
    transport: 240,
    pendingTabOrBuffer: 4500,
    mode: "clear-tab",
  },
  currencyConverter: {
    amount: 1000,
    from: "USD",
    to: "INR",
  },
  salary: {
    annualGross: 78000,
    taxRatePercent: 22,
    retirementPercent: 6,
    monthlyInsurance: 180,
  },
  daycare: {
    childrenCount: 2,
    tier: "standard",
    monthlyBasePerChild: 1100,
    monthlySupplies: 120,
    monthlyBudgetAllocation: 2600,
    targetSavingsGoal: 6000,
  },
  costCutting: {
    targetLoan: "education-loan",
    items: [
      {
        id: "dining-takeout",
        label: "Dining Out & Takeout",
        monthlyAmount: 180,
        enabled: true,
      },
      {
        id: "streaming-subs",
        label: "Unused Streaming & Subscriptions",
        monthlyAmount: 45,
        enabled: true,
      },
      {
        id: "rideshare-delivery",
        label: "Rideshare & Delivery Fees",
        monthlyAmount: 95,
        enabled: true,
      },
      {
        id: "specialty-coffee",
        label: "Daily Specialty Coffee",
        monthlyAmount: 65,
        enabled: false,
      },
      {
        id: "impulse-shopping",
        label: "Impulse Retail & Gadgets",
        monthlyAmount: 120,
        enabled: false,
      },
    ],
  },
};

function sanitizeNonNegative(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }
  return value;
}

function roundTo2(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.round(value * 100) / 100;
}

export function formatCurrency(
  amount: number,
  currency: CurrencyCode = "USD"
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const locale = currency === "INR" ? "en-IN" : "en-US";
  const isWhole = Math.abs(safeAmount - Math.round(safeAmount)) < 0.005;
  const fractionDigits = currency === "JPY" || isWhole ? 0 : 2;

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safeAmount);
}

function formatISODateLocal(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function computeTargetDate(
  monthsFloat: number,
  fromDate: Date = new Date()
): {
  months: number;
  days: number;
  targetDateISO: string;
  targetDateFormatted: string;
} {
  const base = new Date(
    fromDate.getFullYear(),
    fromDate.getMonth(),
    fromDate.getDate()
  );

  if (!Number.isFinite(monthsFloat) || monthsFloat <= 0) {
    return {
      months: 0,
      days: 0,
      targetDateISO: formatISODateLocal(base),
      targetDateFormatted: base.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
  }

  const wholeMonths = Math.floor(monthsFloat);
  const fractionalMonth = monthsFloat - wholeMonths;

  // Clamp day-of-month so adding months from e.g. Jan 31 does not skip Feb.
  const rawMonthIndex = base.getMonth() + wholeMonths;
  const targetYear = base.getFullYear() + Math.floor(rawMonthIndex / 12);
  const targetMonth = ((rawMonthIndex % 12) + 12) % 12;
  const daysInTargetMonth = new Date(targetYear, targetMonth + 1, 0).getDate();
  const clampedDay = Math.min(base.getDate(), daysInTargetMonth);

  const target = new Date(targetYear, targetMonth, clampedDay);
  const remainingDays = Math.round(fractionalMonth * daysInTargetMonth);
  if (remainingDays > 0) {
    target.setDate(target.getDate() + remainingDays);
  }

  // Use UTC midnight difference to avoid daylight-saving hour skew.
  const utcBase = Date.UTC(base.getFullYear(), base.getMonth(), base.getDate());
  const utcTarget = Date.UTC(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  const exactDays = Math.max(0, Math.round((utcTarget - utcBase) / 86_400_000));

  return {
    months: Math.round(monthsFloat * 10) / 10,
    days: exactDays,
    targetDateISO: formatISODateLocal(target),
    targetDateFormatted: target.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}

function computeReducingBalanceEmi(
  principal: number,
  annualRate: number,
  tenureMonths: number
): number {
  const p = sanitizeNonNegative(principal);
  const n = Math.max(1, Math.round(sanitizeNonNegative(tenureMonths)));
  const monthlyRate = sanitizeNonNegative(annualRate) / 100 / 12;

  if (p === 0) {
    return 0;
  }
  if (monthlyRate === 0) {
    return p / n;
  }

  const factor = Math.pow(1 + monthlyRate, n);
  return (p * monthlyRate * factor) / (factor - 1);
}

interface AmortizationOutput {
  repaymentMonths: number;
  repaymentInterest: number;
  isFeasible: boolean;
  warning?: string;
}

function simulateReducingBalance(
  startingPrincipal: number,
  annualRate: number,
  monthlyPayment: number
): AmortizationOutput {
  const p = sanitizeNonNegative(startingPrincipal);
  const payment = sanitizeNonNegative(monthlyPayment);
  const monthlyRate = sanitizeNonNegative(annualRate) / 100 / 12;

  if (p === 0) {
    return { repaymentMonths: 0, repaymentInterest: 0, isFeasible: true };
  }

  const firstMonthInterest = p * monthlyRate;
  if (payment <= 0 || (monthlyRate > 0 && payment <= firstMonthInterest + 1e-6)) {
    return {
      repaymentMonths: 0,
      repaymentInterest: 0,
      isFeasible: false,
      warning:
        "Monthly payment does not exceed accruing monthly interest. Increase payment or reduce principal/rate.",
    };
  }

  let balance = p;
  let totalInterest = 0;
  let months = 0;
  const maxMonths = 1200;

  while (balance > 1e-4 && months < maxMonths) {
    const interest = balance * monthlyRate;
    const due = balance + interest;

    if (due <= payment) {
      const fraction = Math.min(1, Math.max(0.01, due / payment));
      totalInterest += interest;
      months += fraction;
      balance = 0;
      break;
    }

    balance = due - payment;
    totalInterest += interest;
    months += 1;
  }

  if (balance > 1e-2) {
    return {
      repaymentMonths: months,
      repaymentInterest: totalInterest,
      isFeasible: false,
      warning:
        "Loan payoff exceeds 100 years at this payment level. Increase monthly payment.",
    };
  }

  return {
    repaymentMonths: months,
    repaymentInterest: totalInterest,
    isFeasible: true,
  };
}

function futureValueMonthlyCompounded(
  monthlyContribution: number,
  months: number,
  annualApyPercent = 8
): number {
  const pmt = sanitizeNonNegative(monthlyContribution);
  if (pmt === 0 || months <= 0) {
    return 0;
  }
  const monthlyYield = Math.pow(1 + annualApyPercent / 100, 1 / 12) - 1;
  return pmt * ((Math.pow(1 + monthlyYield, months) - 1) / monthlyYield);
}

export interface EducationLoanResult {
  baseEmi: number;
  effectiveMonthlyPayment: number;
  effectivePrincipalAfterMoratorium: number;
  clearance: ClearanceResult;
  currentDtiPercent: number;
  currentNetFreeCashFlow: number;
  postClearanceNetFreeCashFlow: number;
  wealth1Year: number;
  wealth5Year: number;
}

export function calculateEducationLoan(
  state: EducationLoanState
): EducationLoanResult {
  const principal = sanitizeNonNegative(state.principal);
  const annualRate = sanitizeNonNegative(state.annualRate);
  const moratoriumMonths = Math.round(sanitizeNonNegative(state.moratoriumMonths));
  const tenureMonths = Math.max(1, Math.round(sanitizeNonNegative(state.tenureMonths)));
  const extraMonthlyPayment = sanitizeNonNegative(state.extraMonthlyPayment);
  const monthlySalary = sanitizeNonNegative(state.monthlySalary);

  // Simple interest accrues during moratorium and capitalizes at repayment start.
  const monthlyRate = annualRate / 100 / 12;
  const moratoriumInterest = principal * monthlyRate * moratoriumMonths;
  const effectivePrincipalAfterMoratorium = principal + moratoriumInterest;

  const baseEmi = computeReducingBalanceEmi(
    effectivePrincipalAfterMoratorium,
    annualRate,
    tenureMonths
  );
  const effectiveMonthlyPayment = baseEmi + extraMonthlyPayment;

  const sim = simulateReducingBalance(
    effectivePrincipalAfterMoratorium,
    annualRate,
    effectiveMonthlyPayment
  );

  const totalMonths = sim.isFeasible
    ? moratoriumMonths + sim.repaymentMonths
    : 0;
  const dateInfo = computeTargetDate(totalMonths);
  const totalInterest = sim.isFeasible
    ? roundTo2(moratoriumInterest + sim.repaymentInterest)
    : 0;
  const totalPayable = sim.isFeasible ? roundTo2(principal + totalInterest) : 0;

  const clearance: ClearanceResult = {
    ...dateInfo,
    monthlyPayment: roundTo2(effectiveMonthlyPayment),
    totalInterest,
    totalPayable,
    isFeasible: sim.isFeasible,
    warning: sim.warning,
  };

  const currentDtiPercent =
    monthlySalary > 0 ? roundTo2((effectiveMonthlyPayment / monthlySalary) * 100) : 0;
  const currentNetFreeCashFlow = roundTo2(monthlySalary - effectiveMonthlyPayment);
  const postClearanceNetFreeCashFlow = roundTo2(monthlySalary);

  const wealth1Year = roundTo2(
    futureValueMonthlyCompounded(effectiveMonthlyPayment, 12, 8)
  );
  const wealth5Year = roundTo2(
    futureValueMonthlyCompounded(effectiveMonthlyPayment, 60, 8)
  );

  return {
    baseEmi: roundTo2(baseEmi),
    effectiveMonthlyPayment: roundTo2(effectiveMonthlyPayment),
    effectivePrincipalAfterMoratorium: roundTo2(effectivePrincipalAfterMoratorium),
    clearance,
    currentDtiPercent,
    currentNetFreeCashFlow,
    postClearanceNetFreeCashFlow,
    wealth1Year,
    wealth5Year,
  };
}

export interface GeneralLoanResult {
  emi: number;
  principalSharePercent: number;
  interestSharePercent: number;
  dtiPercent: number;
  affordability: "Comfortable" | "Moderate" | "Stretched";
  clearance: ClearanceResult;
}

function calculateGeneralLoanWithExtra(
  state: GeneralLoanState,
  extraMonthlyPayment = 0
): GeneralLoanResult {
  const principal = sanitizeNonNegative(state.principal);
  const annualRate = sanitizeNonNegative(state.annualRate);
  const tenureMonths = Math.max(1, Math.round(sanitizeNonNegative(state.tenureMonths)));
  const monthlySalary = sanitizeNonNegative(state.monthlySalary);
  const extra = sanitizeNonNegative(extraMonthlyPayment);

  const baseEmi = computeReducingBalanceEmi(principal, annualRate, tenureMonths);
  const effectivePayment = baseEmi + extra;

  const sim = simulateReducingBalance(principal, annualRate, effectivePayment);
  const totalMonths = sim.isFeasible ? sim.repaymentMonths : 0;
  const dateInfo = computeTargetDate(totalMonths);

  const totalInterest = sim.isFeasible ? roundTo2(sim.repaymentInterest) : 0;
  const totalPayable = sim.isFeasible ? roundTo2(principal + totalInterest) : 0;

  const principalSharePercent =
    totalPayable > 0 ? roundTo2((principal / totalPayable) * 100) : 100;
  const interestSharePercent =
    totalPayable > 0 ? roundTo2(100 - principalSharePercent) : 0;

  const dtiPercent =
    monthlySalary > 0 ? roundTo2((effectivePayment / monthlySalary) * 100) : 0;

  let affordability: "Comfortable" | "Moderate" | "Stretched" = "Comfortable";
  if (effectivePayment > 0 && (monthlySalary === 0 || dtiPercent > 36)) {
    affordability = "Stretched";
  } else if (dtiPercent > 20) {
    affordability = "Moderate";
  }

  return {
    emi: roundTo2(baseEmi),
    principalSharePercent,
    interestSharePercent,
    dtiPercent,
    affordability,
    clearance: {
      ...dateInfo,
      monthlyPayment: roundTo2(effectivePayment),
      totalInterest,
      totalPayable,
      isFeasible: sim.isFeasible,
      warning: sim.warning,
    },
  };
}

export function calculateGeneralLoan(state: GeneralLoanState): GeneralLoanResult {
  return calculateGeneralLoanWithExtra(state, 0);
}

export interface DailyLifeResult {
  totalExpenses: number;
  dailyBurnRate: number;
  monthlySurplus: number;
  clearance: ClearanceResult;
}

export function calculateDailyLife(state: DailyLifeState): DailyLifeResult {
  const monthlySalary = sanitizeNonNegative(state.monthlySalary);
  const rent = sanitizeNonNegative(state.rent);
  const groceries = sanitizeNonNegative(state.groceries);
  const utilities = sanitizeNonNegative(state.utilities);
  const transport = sanitizeNonNegative(state.transport);
  const target = sanitizeNonNegative(state.pendingTabOrBuffer);

  const totalExpenses = roundTo2(rent + groceries + utilities + transport);
  const dailyBurnRate = roundTo2(totalExpenses / 30);
  const monthlySurplus = roundTo2(monthlySalary - totalExpenses);

  if (target === 0) {
    return {
      totalExpenses,
      dailyBurnRate,
      monthlySurplus,
      clearance: {
        ...computeTargetDate(0),
        monthlyPayment: Math.max(0, monthlySurplus),
        totalInterest: 0,
        totalPayable: 0,
        isFeasible: true,
      },
    };
  }

  if (monthlySurplus <= 0) {
    return {
      totalExpenses,
      dailyBurnRate,
      monthlySurplus,
      clearance: {
        ...computeTargetDate(0),
        monthlyPayment: 0,
        totalInterest: 0,
        totalPayable: roundTo2(target),
        isFeasible: false,
        warning:
          "Monthly expenses meet or exceed salary. Reduce monthly burn or increase income to create surplus.",
      },
    };
  }

  const monthsFloat = target / monthlySurplus;
  return {
    totalExpenses,
    dailyBurnRate,
    monthlySurplus,
    clearance: {
      ...computeTargetDate(monthsFloat),
      monthlyPayment: monthlySurplus,
      totalInterest: 0,
      totalPayable: roundTo2(target),
      isFeasible: true,
    },
  };
}

export function convertCurrency(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  rates: Record<CurrencyCode, number> = CURRENCY_RATES_USD
): number {
  const safeAmount = sanitizeNonNegative(amount);
  const fromRate = rates[from] > 0 ? rates[from] : CURRENCY_RATES_USD[from];
  const toRate = rates[to] > 0 ? rates[to] : CURRENCY_RATES_USD[to];
  const usdValue = safeAmount / fromRate;
  return roundTo2(usdValue * toRate);
}

export interface SalaryResult {
  monthlyGross: number;
  monthlyTax: number;
  monthlyRetirement: number;
  monthlyInsurance: number;
  monthlyNet: number;
  annualNet: number;
  needs50: number;
  wants30: number;
  savings20: number;
}

export function calculateSalary(state: SalaryState): SalaryResult {
  const annualGross = sanitizeNonNegative(state.annualGross);
  const taxRate = Math.min(100, sanitizeNonNegative(state.taxRatePercent));
  const retirementRate = Math.min(
    100,
    sanitizeNonNegative(state.retirementPercent)
  );
  const monthlyInsurance = sanitizeNonNegative(state.monthlyInsurance);

  const monthlyGross = annualGross / 12;
  const monthlyTax = monthlyGross * (taxRate / 100);
  const monthlyRetirement = monthlyGross * (retirementRate / 100);
  const monthlyNet = Math.max(
    0,
    monthlyGross - monthlyTax - monthlyRetirement - monthlyInsurance
  );
  const annualNet = monthlyNet * 12;

  return {
    monthlyGross: roundTo2(monthlyGross),
    monthlyTax: roundTo2(monthlyTax),
    monthlyRetirement: roundTo2(monthlyRetirement),
    monthlyInsurance: roundTo2(monthlyInsurance),
    monthlyNet: roundTo2(monthlyNet),
    annualNet: roundTo2(annualNet),
    needs50: roundTo2(monthlyNet * 0.5),
    wants30: roundTo2(monthlyNet * 0.3),
    savings20: roundTo2(monthlyNet * 0.2),
  };
}

export interface DaycareResult {
  baseSubtotal: number;
  siblingDiscountAmount: number;
  discountedCareCost: number;
  totalMonthlyCost: number;
  monthlySurplusOrGap: number;
  clearance: ClearanceResult;
}

export function calculateDaycare(state: DaycareState): DaycareResult {
  const childrenCount = Math.max(1, Math.round(sanitizeNonNegative(state.childrenCount)));
  const multiplier = DAYCARE_TIER_MULTIPLIERS[state.tier] ?? 1.0;
  const perChildTiered = sanitizeNonNegative(state.monthlyBasePerChild) * multiplier;
  const supplies = sanitizeNonNegative(state.monthlySupplies);
  const budget = sanitizeNonNegative(state.monthlyBudgetAllocation);
  const targetGoal = sanitizeNonNegative(state.targetSavingsGoal);

  const baseSubtotal = perChildTiered * childrenCount;
  const additionalChildren = Math.max(0, childrenCount - 1);
  // Automatic 15% sibling discount applied to every child beyond the 1st.
  const siblingDiscountAmount = additionalChildren * perChildTiered * 0.15;
  const discountedCareCost = baseSubtotal - siblingDiscountAmount;
  const totalMonthlyCost = discountedCareCost + supplies;
  const monthlySurplusOrGap = budget - totalMonthlyCost;

  let clearance: ClearanceResult;
  if (targetGoal === 0) {
    clearance = {
      ...computeTargetDate(0),
      monthlyPayment: roundTo2(Math.max(0, monthlySurplusOrGap)),
      totalInterest: 0,
      totalPayable: 0,
      isFeasible: true,
    };
  } else if (monthlySurplusOrGap <= 0) {
    clearance = {
      ...computeTargetDate(0),
      monthlyPayment: 0,
      totalInterest: 0,
      totalPayable: roundTo2(targetGoal),
      isFeasible: false,
      warning:
        "Daycare cost exceeds or equals your monthly budget allocation. Increase budget or switch care tier to build savings.",
    };
  } else {
    const monthsFloat = targetGoal / monthlySurplusOrGap;
    clearance = {
      ...computeTargetDate(monthsFloat),
      monthlyPayment: roundTo2(monthlySurplusOrGap),
      totalInterest: 0,
      totalPayable: roundTo2(targetGoal),
      isFeasible: true,
    };
  }

  return {
    baseSubtotal: roundTo2(baseSubtotal),
    siblingDiscountAmount: roundTo2(siblingDiscountAmount),
    discountedCareCost: roundTo2(discountedCareCost),
    totalMonthlyCost: roundTo2(totalMonthlyCost),
    monthlySurplusOrGap: roundTo2(monthlySurplusOrGap),
    clearance,
  };
}

export interface CostCuttingResult {
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  baselineClearance: ClearanceResult;
  acceleratedClearance: ClearanceResult;
  monthsSaved: number;
  daysSaved: number;
  interestSaved: number;
}

export function calculateCostCutting(
  snapshot: FinancialSnapshot
): CostCuttingResult {
  const costCutting: CostCuttingState = snapshot.costCutting;
  const totalMonthlySavings = roundTo2(
    costCutting.items.reduce(
      (sum, item) =>
        item.enabled ? sum + sanitizeNonNegative(item.monthlyAmount) : sum,
      0
    )
  );
  const totalAnnualSavings = roundTo2(totalMonthlySavings * 12);

  const baselineClearance =
    costCutting.targetLoan === "education-loan"
      ? calculateEducationLoan(snapshot.educationLoan).clearance
      : calculateGeneralLoan(snapshot.generalLoan).clearance;

  const acceleratedClearance =
    costCutting.targetLoan === "education-loan"
      ? calculateEducationLoan({
          ...snapshot.educationLoan,
          extraMonthlyPayment:
            sanitizeNonNegative(snapshot.educationLoan.extraMonthlyPayment) +
            totalMonthlySavings,
        }).clearance
      : calculateGeneralLoanWithExtra(snapshot.generalLoan, totalMonthlySavings)
          .clearance;

  const bothFeasible =
    baselineClearance.isFeasible && acceleratedClearance.isFeasible;

  const monthsSaved = bothFeasible
    ? Math.max(
        0,
        Math.round((baselineClearance.months - acceleratedClearance.months) * 10) /
          10
      )
    : 0;
  const daysSaved = bothFeasible
    ? Math.max(0, baselineClearance.days - acceleratedClearance.days)
    : 0;
  const interestSaved = bothFeasible
    ? Math.max(
        0,
        roundTo2(
          baselineClearance.totalInterest - acceleratedClearance.totalInterest
        )
      )
    : 0;

  return {
    totalMonthlySavings,
    totalAnnualSavings,
    baselineClearance,
    acceleratedClearance,
    monthsSaved,
    daysSaved,
    interestSaved,
  };
}

const TOOL_KEYWORD_RULES: Array<{ toolId: ToolId; keywords: string[] }> = [
  {
    toolId: "education-loan",
    keywords: [
      "education loan",
      "student loan",
      "education",
      "tuition",
      "moratorium",
      "grace period",
      "college loan",
      "study loan",
      "university",
    ],
  },
  {
    toolId: "cost-cutting",
    keywords: [
      "cost cutting",
      "cost-cutting",
      "cut cost",
      "cut expenses",
      "cost cut",
      "subscriptions",
      "subscription",
      "payoff faster",
      "pay off faster",
      "accelerate",
      "trim spending",
      "save faster",
    ],
  },
  {
    toolId: "daycare",
    keywords: [
      "daycare",
      "childcare",
      "child care",
      "preschool",
      "sibling discount",
      "nanny",
      "babysit",
      "kids",
      "children",
    ],
  },
  {
    toolId: "currency",
    keywords: [
      "currency",
      "convert",
      "exchange rate",
      "forex",
      "fx",
      "usd",
      "inr",
      "eur",
      "gbp",
      "aed",
      "jpy",
      "cad",
      "aud",
      "rupee",
      "dollar",
      "euro",
      "pound",
      "dirham",
      "yen",
    ],
  },
  {
    toolId: "salary",
    keywords: [
      "salary",
      "take-home",
      "take home",
      "gross",
      "net pay",
      "paycheck",
      "50/30/20",
      "tax rate",
      "retirement",
      "401k",
    ],
  },
  {
    toolId: "daily-life",
    keywords: [
      "daily life",
      "daily burn",
      "burn rate",
      "rent",
      "groceries",
      "utilities",
      "transport",
      "pending tab",
      "buffer",
      "emergency fund",
      "monthly expenses",
      "living expense",
    ],
  },
  {
    toolId: "general-loan",
    keywords: [
      "general loan",
      "personal loan",
      "car loan",
      "auto loan",
      "home loan",
      "mortgage",
      "emi",
      "loan",
      "debt",
    ],
  },
];

export function detectToolFromMessage(message: string): ToolId | null {
  const normalized = message.toLowerCase().trim();
  if (!normalized) {
    return null;
  }

  for (const rule of TOOL_KEYWORD_RULES) {
    for (const kw of rule.keywords) {
      if (normalized.includes(kw)) {
        return rule.toolId;
      }
    }
  }

  return null;
}

export function normalizeSnapshot(raw: unknown): FinancialSnapshot {
  if (!raw || typeof raw !== "object") {
    return DEFAULT_SNAPSHOT;
  }

  const obj = raw as Record<string, unknown>;
  const eduRaw = (obj.educationLoan ?? obj.education_loan) as
    | Partial<EducationLoanState>
    | undefined;
  const genRaw = (obj.generalLoan ?? obj.general_loan) as
    | Partial<GeneralLoanState>
    | undefined;
  const dailyRaw = (obj.dailyLife ?? obj.daily_life) as
    | Partial<DailyLifeState>
    | undefined;
  const currencyRaw = (obj.currencyConverter ?? obj.currency_converter) as
    | Partial<FinancialSnapshot["currencyConverter"]>
    | undefined;
  const salaryRaw = obj.salary as Partial<SalaryState> | undefined;
  const daycareRaw = obj.daycare as Partial<DaycareState> | undefined;
  const costRaw = (obj.costCutting ?? obj.cost_cutting) as
    | Partial<CostCuttingState>
    | undefined;

  const currency =
    typeof obj.currency === "string" && obj.currency in CURRENCY_RATES_USD
      ? (obj.currency as CurrencyCode)
      : DEFAULT_SNAPSHOT.currency;

  const rawActiveLoan = obj.activeLoan ?? obj.active_loan;
  const activeLoan =
    rawActiveLoan === "general-loan" || rawActiveLoan === "education-loan"
      ? rawActiveLoan
      : DEFAULT_SNAPSHOT.activeLoan;

  return {
    currency,
    activeLoan,
    educationLoan: { ...DEFAULT_SNAPSHOT.educationLoan, ...(eduRaw ?? {}) },
    generalLoan: { ...DEFAULT_SNAPSHOT.generalLoan, ...(genRaw ?? {}) },
    dailyLife: { ...DEFAULT_SNAPSHOT.dailyLife, ...(dailyRaw ?? {}) },
    currencyConverter: {
      ...DEFAULT_SNAPSHOT.currencyConverter,
      ...(currencyRaw ?? {}),
    },
    salary: { ...DEFAULT_SNAPSHOT.salary, ...(salaryRaw ?? {}) },
    daycare: { ...DEFAULT_SNAPSHOT.daycare, ...(daycareRaw ?? {}) },
    costCutting: {
      ...DEFAULT_SNAPSHOT.costCutting,
      ...(costRaw ?? {}),
      items: Array.isArray(costRaw?.items)
        ? costRaw.items
        : DEFAULT_SNAPSHOT.costCutting.items,
    },
  };
}

export function generateFallbackReply(
  message: string,
  rawSnapshot: FinancialSnapshot | Record<string, unknown> = DEFAULT_SNAPSHOT,
  rates: Record<CurrencyCode, number> = CURRENCY_RATES_USD
): { reply: string; detectedTool: ToolId | null } {
  const snapshot = normalizeSnapshot(rawSnapshot);
  const detectedTool = detectToolFromMessage(message);
  const currency = snapshot.currency;
  const fmt = (value: number) => formatCurrency(value, currency);

  switch (detectedTool) {
    case "education-loan": {
      const res = calculateEducationLoan(snapshot.educationLoan);
      const c = res.clearance;
      return {
        detectedTool,
        reply: c.isFeasible
          ? `Your education loan of ${fmt(snapshot.educationLoan.principal)} at ${snapshot.educationLoan.annualRate}% APR (with a ${snapshot.educationLoan.moratoriumMonths}-month grace period) reaches ${fmt(res.effectivePrincipalAfterMoratorium)} at repayment start. Paying ${fmt(res.effectiveMonthlyPayment)}/mo (${fmt(res.baseEmi)} base EMI + ${fmt(snapshot.educationLoan.extraMonthlyPayment)} extra) puts your DTI at ${res.currentDtiPercent}% and clears the loan in ${c.months} months (${c.days} calendar days) by ${c.targetDateFormatted}. Redirecting that payment at 8% APY after clearance builds ${fmt(res.wealth1Year)} in 1 year and ${fmt(res.wealth5Year)} in 5 years.`
          : `Your education loan payment of ${fmt(res.effectiveMonthlyPayment)}/mo does not cover accruing monthly interest on ${fmt(res.effectivePrincipalAfterMoratorium)}. Increase your monthly payment in the interactive calculator below to project a valid clearance date.`,
      };
    }

    case "general-loan": {
      const res = calculateGeneralLoan(snapshot.generalLoan);
      const c = res.clearance;
      return {
        detectedTool,
        reply: `For your ${fmt(snapshot.generalLoan.principal)} general loan at ${snapshot.generalLoan.annualRate}% APR over ${snapshot.generalLoan.tenureMonths} months, the EMI is ${fmt(res.emi)}/mo (${res.dtiPercent}% DTI — ${res.affordability} affordability). Principal makes up ${res.principalSharePercent}% of total payments and interest accounts for ${res.interestSharePercent}% (${fmt(c.totalInterest)}). Payoff completes in ${c.months} months (${c.days} days) on ${c.targetDateFormatted}.`,
      };
    }

    case "daily-life": {
      const res = calculateDailyLife(snapshot.dailyLife);
      const c = res.clearance;
      const goalLabel =
        snapshot.dailyLife.mode === "clear-tab"
          ? "clear your pending tab"
          : "reach your target buffer";
      return {
        detectedTool,
        reply: c.isFeasible
          ? `Your core living expenses total ${fmt(res.totalExpenses)}/mo (${fmt(res.dailyBurnRate)}/day burn rate), leaving a monthly surplus of ${fmt(res.monthlySurplus)} from your ${fmt(snapshot.dailyLife.monthlySalary)} salary. At this pace, you will ${goalLabel} of ${fmt(snapshot.dailyLife.pendingTabOrBuffer)} in ${c.months} months (${c.days} days) by ${c.targetDateFormatted}.`
          : `Your monthly living expenses (${fmt(res.totalExpenses)}) currently meet or exceed your ${fmt(snapshot.dailyLife.monthlySalary)} salary. Trim recurring expenses in the Daily Life card below to generate surplus toward your ${fmt(snapshot.dailyLife.pendingTabOrBuffer)} goal.`,
      };
    }

    case "currency": {
      const { amount, from, to } = snapshot.currencyConverter;
      const converted = convertCurrency(amount, from, to, rates);
      const unitRate = convertCurrency(1, from, to, rates);
      return {
        detectedTool,
        reply: `${formatCurrency(amount, from)} converts to ${formatCurrency(converted, to)} (1 ${from} = ${unitRate} ${to}). Use the interactive converter below to swap currencies or compare all 8 supported currencies at a glance.`,
      };
    }

    case "salary": {
      const res = calculateSalary(snapshot.salary);
      return {
        detectedTool,
        reply: `On an annual gross salary of ${fmt(snapshot.salary.annualGross)} with ${snapshot.salary.taxRatePercent}% tax, ${snapshot.salary.retirementPercent}% retirement, and ${fmt(res.monthlyInsurance)}/mo insurance, your estimated take-home pay is ${fmt(res.monthlyNet)}/mo (${fmt(res.annualNet)}/yr). Using a 50/30/20 plan: ${fmt(res.needs50)} for Needs, ${fmt(res.wants30)} for Wants, and ${fmt(res.savings20)} for Savings & Debt Paydown.`,
      };
    }

    case "daycare": {
      const res = calculateDaycare(snapshot.daycare);
      const c = res.clearance;
      return {
        detectedTool,
        reply: `For ${snapshot.daycare.childrenCount} ${snapshot.daycare.childrenCount === 1 ? "child" : "children"} in the ${snapshot.daycare.tier} tier, total monthly childcare (including ${fmt(snapshot.daycare.monthlySupplies)} supplies and a ${fmt(res.siblingDiscountAmount)} 15% sibling discount) comes to ${fmt(res.totalMonthlyCost)}/mo. Against your ${fmt(snapshot.daycare.monthlyBudgetAllocation)} budget, that leaves ${fmt(res.monthlySurplusOrGap)}/mo${c.isFeasible ? `—reaching your ${fmt(snapshot.daycare.targetSavingsGoal)} childcare savings goal in ${c.months} months (${c.days} days) by ${c.targetDateFormatted}.` : ". Adjust tier or budget below to build toward your savings goal."}`,
      };
    }

    case "cost-cutting": {
      const res = calculateCostCutting(snapshot);
      const targetName =
        snapshot.costCutting.targetLoan === "education-loan"
          ? "Education Loan"
          : "General Loan";
      return {
        detectedTool,
        reply: `Your active cost cuts free up ${fmt(res.totalMonthlySavings)}/mo (${fmt(res.totalAnnualSavings)}/yr). Applying those savings to your ${targetName} accelerates payoff by ${res.monthsSaved} months (${res.daysSaved} calendar days sooner — clearing on ${res.acceleratedClearance.targetDateFormatted} instead of ${res.baselineClearance.targetDateFormatted}) and saves ${fmt(res.interestSaved)} in interest.`,
      };
    }

    default: {
      const edu = calculateEducationLoan(snapshot.educationLoan);
      const daily = calculateDailyLife(snapshot.dailyLife);
      const salary = calculateSalary(snapshot.salary);
      return {
        detectedTool: null,
        reply: `Here is your live FinSmart AI snapshot (${currency}): Take-home pay is ${fmt(salary.monthlyNet)}/mo, daily living expenses are ${fmt(daily.totalExpenses)}/mo (surplus ${fmt(daily.monthlySurplus)}/mo), and your Education Loan clears in ${edu.clearance.months} months (${edu.clearance.targetDateFormatted}). Ask about Education Loans, General Loans, Daily Life, Currency, Salary, Daycare, or Cost Cutting—or pick a calculator from the + menu below.`,
      };
    }
  }
}
