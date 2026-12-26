import {
  findPayrollValues,
  payrollValuesOn,
  yearOf,
  type PayrollValues,
} from "@/lib/calculators/payroll-values";
import { formatBRL } from "@/lib/format";

/** The values a page is working with, and what it has to tell the visitor about their dates. */
export interface PayrollView {
  values: PayrollValues;
  /** Today's year, in Brasília. */
  year: number;
  /** The year before, when it had other values: a payment of that year may still be owed by them. */
  lastYear: number | null;
  isLastYearChosen: boolean;
  /** What of this year is not on file yet, so that the sum uses an older one. */
  pending: { minimumWage: boolean; inss: boolean };
}

export function payrollView(day: string, wantsLastYear: boolean): PayrollView {
  const year = Number(day.slice(0, 4));
  const ofToday = payrollValuesOn(day);
  const found = findPayrollValues(`${year - 1}-12-31`);
  const isAnother = found?.minimumWage !== ofToday.minimumWage || found?.inss !== ofToday.inss;
  const ofLastYear = isAnother ? found : null;
  const chosen = wantsLastYear ? ofLastYear : null;
  const values = chosen ?? ofToday;

  return {
    values,
    year,
    lastYear: ofLastYear ? year - 1 : null,
    isLastYearChosen: chosen !== null,
    pending: {
      minimumWage: !chosen && yearOf(values.minimumWage) < year,
      inss: !chosen && yearOf(values.inss) < year,
    },
  };
}

/** One line for the display and the tape. Null when the sum uses this year's values. */
export function payrollNote({ values, year, lastYear, isLastYearChosen, pending }: PayrollView) {
  const inssYear = yearOf(values.inss);
  if (isLastYearChosen) return `Com os valores de ${lastYear}.`;
  if (pending.minimumWage) return `Com valores anteriores: os de ${year} ainda não entraram.`;
  if (pending.inss) return `Com o INSS de ${inssYear}: a tabela de ${year} ainda não entrou.`;
  return null;
}

/** When a table holds, to complete its title: "em 2026", while its values are all of one year. */
export function payrollPeriod({ minimumWage, inss }: PayrollValues): string {
  const inssYear = yearOf(inss);
  return yearOf(minimumWage) === inssYear ? `em ${inssYear}` : `com o INSS de ${inssYear}`;
}

/**
 * What the notice says, as its strong first sentence and the rest. "Até a última revisão", because a
 * portaria may be hours old, and the page cannot know.
 */
export function payrollNotice({ values, year, lastYear, isLastYearChosen, pending }: PayrollView) {
  const wage = formatBRL(values.minimumWage.amount);
  const inssYear = yearOf(values.inss);

  if (isLastYearChosen) {
    return {
      title: `Valores de ${lastYear}.`,
      text: `A conta usa o salário mínimo de ${wage} e a tabela do INSS de ${inssYear}.`,
    };
  }
  // Nobody updated the site: the decree comes out in December.
  if (pending.minimumWage) {
    return {
      title: `A conta ainda usa valores anteriores a ${year}.`,
      text: `O salário mínimo e a tabela do INSS de ${year} ainda não entraram, e o resultado pode mudar.`,
    };
  }
  if (pending.inss) {
    return {
      title: `A conta ainda usa a tabela do INSS de ${inssYear}.`,
      text: `Até a última revisão desta página, a de ${year} não tinha sido publicada. O resultado pode mudar quando ela sair. O salário mínimo já é o de ${year}, ${wage}.`,
    };
  }
  return { title: `Valores de ${year}.`, text: null };
}

/** The values the page was built with: what goes in the document head and in the first render. */
export const BUILD_VALUES = payrollValuesOn(__BUILD_DAY__);

/**
 * `build` run once for each pair of wage and table. The tables and the texts of a page are worked
 * out for its head, for the first render and again when the visitor changes the year.
 */
export function oncePerValues<T>(build: (values: PayrollValues) => T) {
  const built = new Map<string, T>();
  return (values: PayrollValues): T => {
    const key = `${values.minimumWage.from} ${values.inss.from}`;
    const content = built.get(key) ?? build(values);
    built.set(key, content);
    return content;
  };
}
