import { useLayoutEffect, useState } from "react";
import { DisclaimerBox } from "@/components/calculator/results";
import { INSS_REFERENCE_YEAR } from "@/lib/calculators/inss-constants";
import { yearAfterReference } from "@/lib/reference-year";

interface ReferenceYearNoticeProps {
  /**
   * What the page takes from the tables: the wage and INSS behind its result, the tax a deduction
   * saves, or one table column.
   */
  scope?: "result" | "taxSaving" | "minimumWageColumn";
}

/**
 * Tells the visitor that the minimum wage and the INSS table belong to a year that has ended. It
 * takes itself down when `INSS_REFERENCE_YEAR` moves.
 *
 * The first render is always empty, because the prerendered HTML was built in the reference year
 * and hydration has to match it. The clock is read after mounting, before the browser paints.
 */
export function ReferenceYearNotice({ scope = "result" }: ReferenceYearNoticeProps) {
  const [currentYear, setCurrentYear] = useState<number | null>(null);

  useLayoutEffect(() => {
    setCurrentYear(yearAfterReference(INSS_REFERENCE_YEAR, new Date()));
  }, []);

  if (currentYear === null) return null;

  if (scope === "minimumWageColumn") {
    return (
      // Between a paragraph and a table inside <Prose>, which spaces neither.
      <div className="my-4">
        <DisclaimerBox>
          <p>
            <strong>Valores de {INSS_REFERENCE_YEAR}.</strong> O salário mínimo usado na tabela é o
            de {INSS_REFERENCE_YEAR}. O de {currentYear} ainda não entrou na conta, e a coluna em
            salários mínimos pode mudar.
          </p>
        </DisclaimerBox>
      </div>
    );
  }

  if (scope === "taxSaving") {
    return (
      <DisclaimerBox>
        <p>
          <strong>Valores de {INSS_REFERENCE_YEAR}.</strong> A economia de imposto usa as tabelas do
          INSS e do imposto de renda de {INSS_REFERENCE_YEAR}. As de {currentYear} ainda não
          entraram na conta, e a economia pode mudar.
        </p>
      </DisclaimerBox>
    );
  }

  return (
    <DisclaimerBox>
      <p>
        <strong>Valores de {INSS_REFERENCE_YEAR}.</strong> O salário mínimo e o INSS usados nesta
        página são os de {INSS_REFERENCE_YEAR}. Os de {currentYear} ainda não entraram na conta, e o
        resultado pode mudar.
      </p>
    </DisclaimerBox>
  );
}
