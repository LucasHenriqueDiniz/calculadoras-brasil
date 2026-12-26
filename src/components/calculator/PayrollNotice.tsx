import { DisclaimerBox } from "@/components/calculator/results";
import { payrollNotice } from "@/lib/payroll-view";
import type { PayrollYear } from "@/lib/usePayrollYear";

interface PayrollNoticeProps {
  payroll: PayrollYear;
  /**
   * Who may still need last year's values on this page, as a question. It comes with the key that
   * puts them in the sum. Left out where nobody does.
   */
  lastYearQuestion?: (lastYear: number) => string;
}

/**
 * Beside the result, what the visitor has to know about the year of its values: that the new INSS
 * table is not out yet, or that they chose the values of last year. Empty until the first year
 * turns after the oldest values on file.
 */
export function PayrollNotice({ payroll, lastYearQuestion }: PayrollNoticeProps) {
  const { lastYear, year, isLastYearChosen, pending, chooseLastYear } = payroll;
  const question = lastYear === null ? undefined : lastYearQuestion?.(lastYear);
  const isPending = pending.inss || pending.minimumWage;
  if (!isPending && !question) return null;

  const { title, text } = payrollNotice(payroll);
  return (
    <DisclaimerBox>
      <p>
        <strong>{title}</strong> {text}
      </p>
      {question ? (
        <div className="grid justify-items-start gap-2">
          {isLastYearChosen ? null : <p>{question}</p>}
          <button type="button" className="key" onClick={() => chooseLastYear(!isLastYearChosen)}>
            {isLastYearChosen ? `Voltar aos valores de ${year}` : `Usar os valores de ${lastYear}`}
          </button>
        </div>
      ) : null}
    </DisclaimerBox>
  );
}
