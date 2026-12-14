# FinSmart AI — System Architecture (`ARCHITECTURE.md`)

## 1. High-Level Overview
FinSmart AI pairs a conversational Gemini 2026 workspace with seven live, interactive financial calculators mounted directly inside the chat stream. Every number displayed in cards and fallback responses comes from a pure TypeScript math engine (`lib/financeMath.ts`), while natural-language coaching is powered by `gemini-2.5-flash` via `@google/genai` on the server (`app/api/chat/route.ts`).

## 2. Next.js App Router Structure
- `app/layout.tsx` — Root layout configuring mobile `Viewport` (`viewportFit: "cover"`, `themeColor: "#FFFFFF"`), PWA metadata (`manifest: "/manifest.json"`, `appleWebApp`), and Google-inspired sans typography.
- `app/globals.css` — Light-only `#FFFFFF` canvas / `#1F1F1F` foreground styles, subtle custom scrollbars, and smooth touch scrolling.
- `app/page.tsx` — Client workspace managing `FinancialSnapshot` state, chat message history, tool routing, `100dvh` layout, safe-area header/prompt bar, and `/api/chat` requests.
- `app/api/chat/route.ts` — Server-only `POST` Route Handler integrating `@google/genai` (`gemini-2.5-flash`) with deterministic snapshot context and offline fallback.

## 3. Domain Types (`lib/types.ts`)
Defines the shared contracts across UI, math engine, and API:
- `ToolId`: `"education-loan" | "general-loan" | "daily-life" | "currency" | "salary" | "daycare" | "cost-cutting"`
- `CurrencyCode`: `"INR" | "USD" | "EUR" | "GBP" | "AED" | "JPY" | "CAD" | "AUD"`
- `ClearanceResult`: Exact `months`, exact calendar `days`, `targetDateISO`, `targetDateFormatted`, `monthlyPayment`, `totalInterest`, `totalPayable`, `isFeasible`, and optional `warning`.
- State interfaces: `EducationLoanState`, `GeneralLoanState`, `DailyLifeState`, `CurrencyState`, `SalaryState`, `DaycareState`, `CostCuttingState`, unified in `FinancialSnapshot`.
- Chat interfaces: `ChatMessage`, `ChatApiRequest`, `ChatApiResponse`.

## 4. Deterministic Finance Engine (`lib/financeMath.ts`)
Pure, side-effect-free TypeScript functions:
- `DEFAULT_SNAPSHOT`: Baseline multi-tool financial profile in `USD`.
- `CURRENCY_RATES_USD` & `CURRENCY_SYMBOLS`, `formatCurrency()`, `convertCurrency()`: Cross-rate conversion and locale-aware formatting across 8 currencies.
- `computeTargetDate(monthsFloat, fromDate?)`: Calendar-accurate month addition with end-of-month clamping, fractional-day projection, and UTC-safe exact calendar day calculation.
- `calculateEducationLoan()`: Moratorium simple-interest capitalization, reducing-balance amortization with extra payment, DTI %, current vs. post-clearance free cash flow, and 1-year / 5-year wealth projections compounded monthly at 8% APY.
- `calculateGeneralLoan()`: Reducing-balance EMI, principal-vs-interest share %, DTI %, and `Comfortable | Moderate | Stretched` affordability tier.
- `calculateDailyLife()`: Monthly expense sum, 30-day daily burn rate, monthly surplus, and clearance/buffer horizon.
- `calculateSalary()`: Gross-to-net breakdown (tax, retirement, insurance) and 50/30/20 allocation targets.
- `calculateDaycare()`: Tiered care pricing (`home-care` 0.85x, `standard` 1.0x, `premium` 1.3x), automatic 15% sibling discount on children beyond the 1st, supplies, budget surplus/gap, and savings goal horizon.
- `calculateCostCutting()`: Sums enabled monthly expense cuts and compares baseline vs. accelerated payoff on the active loan (`monthsSaved`, `daysSaved`, `interestSaved`).
- `detectToolFromMessage()` & `generateFallbackReply()`: Keyword intent detection for all 7 tools and snapshot-grounded deterministic replies.

## 5. Server Chat API (`app/api/chat/route.ts`)
1. Validates incoming `{ message, financialSnapshot }` (`ChatApiRequest`).
2. Detects the matching calculator tool via `detectToolFromMessage(message)`.
3. Reads `process.env.GEMINI_API_KEY` strictly on the server.
4. When present, calls `new GoogleGenAI({ apiKey }).models.generateContent({ model: "gemini-2.5-flash", ... })` with precomputed deterministic metrics from `lib/financeMath.ts` so Gemini cites verified numbers.
5. If `GEMINI_API_KEY` is missing, empty, or the upstream call throws, returns `generateFallbackReply(message, snapshot)` with HTTP `200` (`ChatApiResponse`).

## 6. Component Hierarchy
- `app/page.tsx`
  - `components/SidebarRail.tsx` (mobile slide-over drawer + desktop collapsible rail, New Chat, tool launcher, currency selector, snapshot summary)
  - `components/WelcomeHero.tsx` (empty-state greeting, 7 calculator quick chips, sample prompts)
  - `components/ChatStream.tsx` (centered `max-w-[820px]` feed, user/assistant bubbles, inline tool card mounting):
    - `components/calculators/EducationLoanCard.tsx` + `TimeToClearBanner.tsx`
    - `components/calculators/GeneralLoanCard.tsx` + `TimeToClearBanner.tsx`
    - `components/calculators/DailyLifeCard.tsx` + `TimeToClearBanner.tsx`
    - `components/calculators/CurrencyCard.tsx`
    - `components/calculators/SalaryCard.tsx`
    - `components/calculators/DaycareCard.tsx` + `TimeToClearBanner.tsx`
    - `components/calculators/CostCuttingCard.tsx`
  - `components/ToolsDrawer.tsx` (`+` popover / mobile bottom sheet for launching any of the 7 calculators)

## 7. PWA Configuration
- `public/manifest.json`: Standalone display, `"/"` start URL, `#FFFFFF` background and theme colors, referencing `/icon.svg`.
- `public/icon.svg`: Minimalist `#0B57D0` Gemini Blue vector icon (`any` / `maskable`).
- `app/layout.tsx`: Exports `viewport` (`viewportFit: "cover"`) and `metadata` (`manifest`, `appleWebApp`) for installable iOS/Android home-screen usage.
