import FinSmartWorkspace from "@/components/FinSmartWorkspace";

export default function HomePage() {
  return (
    <FinSmartWorkspace
      seoIntro={
        <>
          <h1 className="text-lg font-semibold tracking-tight text-[#1F1F1F] sm:text-xl">
            FinSmart AI — Education Loan, EMI &amp; Daily Life Calculator
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-[#444746]">
            Calculate exact payoff timelines and budgets inline with 7 live
            calculators: Education Loan Payoff, General Loan EMI, Daily Life
            Budget, Multi-Currency Converter, Salary Take-Home, Daycare Cost
            Estimator, and Cost Cutting Analysis.
          </p>
        </>
      }
    />
  );
}
