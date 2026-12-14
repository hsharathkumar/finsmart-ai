export type ToolId =
  | "education-loan"
  | "general-loan"
  | "daily-life"
  | "currency"
  | "salary"
  | "daycare"
  | "cost-cutting";

export type CurrencyCode =
  | "INR"
  | "USD"
  | "EUR"
  | "GBP"
  | "AED"
  | "JPY"
  | "CAD"
  | "AUD";

export interface ClearanceResult {
  months: number;
  days: number;
  targetDateISO: string;
  targetDateFormatted: string;
  monthlyPayment: number;
  totalInterest: number;
  totalPayable: number;
  isFeasible: boolean;
  warning?: string;
}

export interface EducationLoanState {
  principal: number;
  annualRate: number;
  moratoriumMonths: number;
  tenureMonths: number;
  extraMonthlyPayment: number;
  monthlySalary: number;
}

export interface GeneralLoanState {
  principal: number;
  annualRate: number;
  tenureMonths: number;
  monthlySalary: number;
}

export interface DailyLifeState {
  monthlySalary: number;
  rent: number;
  groceries: number;
  utilities: number;
  transport: number;
  pendingTabOrBuffer: number;
  mode: "clear-tab" | "build-buffer";
}

export interface CurrencyState {
  amount: number;
  from: CurrencyCode;
  to: CurrencyCode;
}

export interface SalaryState {
  annualGross: number;
  taxRatePercent: number;
  retirementPercent: number;
  monthlyInsurance: number;
}

export type DaycareTier = "standard" | "premium" | "home-care";

export interface DaycareState {
  childrenCount: number;
  tier: DaycareTier;
  monthlyBasePerChild: number;
  monthlySupplies: number;
  monthlyBudgetAllocation: number;
  targetSavingsGoal: number;
}

export interface CostCutItem {
  id: string;
  label: string;
  monthlyAmount: number;
  enabled: boolean;
}

export interface CostCuttingState {
  targetLoan: "education-loan" | "general-loan";
  items: CostCutItem[];
}

export interface FinancialSnapshot {
  currency: CurrencyCode;
  activeLoan: "education-loan" | "general-loan";
  educationLoan: EducationLoanState;
  generalLoan: GeneralLoanState;
  dailyLife: DailyLifeState;
  currencyConverter: CurrencyState;
  salary: SalaryState;
  daycare: DaycareState;
  costCutting: CostCuttingState;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolId?: ToolId;
  timestamp: string;
}

export interface ChatApiRequest {
  message: string;
  financialSnapshot: FinancialSnapshot;
}

export interface ChatApiResponse {
  reply: string;
  detectedTool: ToolId | null;
}
