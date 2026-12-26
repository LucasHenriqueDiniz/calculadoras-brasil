import { YourRowNote } from "@/components/calculator/results";
import { Band } from "@/components/layout/Prose";
import { ScrollRegion } from "@/components/layout/ScrollRegion";
import { EXTRA_PAY_DEFAULTS, SALARY_DEFAULTS } from "@/data/calculator-defaults";
import {
  DIVISOR_BEFORE_EC_141,
  FULL_TIME_WEEK,
  HOURLY_DIVISORS,
  MIN_NIGHT_PREMIUM,
} from "@/lib/calculators/extra-pay";
import type { PayrollValues } from "@/lib/calculators/payroll-values";
import { buildOvertimeTable, calculateNetSalary } from "@/lib/calculators/salarioLiquido";
import { formatBRL, formatNumber } from "@/lib/format";
import { nearestLevel } from "@/lib/nearest";
import { oncePerValues } from "@/lib/payroll-view";

const OVERTIME_HOURS = 10;
/** After the minimum wage. */
const TABLE_SALARIES = [2000, 2500, 3000, 4000, 5000, 6000, 8000];
const SHIFT_SALARY = 2500;

const contentFor = oncePerValues((values) => {
  const rows = buildOvertimeTable(
    [values.minimumWage.amount, ...TABLE_SALARIES],
    OVERTIME_HOURS,
    values,
  );
  return {
    rows,
    atExemptionLimit: rows.find((row) => row.monthlyGrossSalary === 5000),
    shiftExample: calculateNetSalary(
      {
        ...SALARY_DEFAULTS,
        monthlyGrossSalary: SHIFT_SALARY,
        extraPay: {
          ...EXTRA_PAY_DEFAULTS,
          schedule: "12x36",
          isNightShift: true,
          hazardGrade: "medium",
        },
      },
      values,
    ),
  };
});

const DIVISOR = HOURLY_DIVISORS[FULL_TIME_WEEK];

export function OvertimeTableSection({
  values,
  monthlyGrossSalary,
}: {
  values: PayrollValues;
  monthlyGrossSalary: number | null;
}) {
  const { rows, atExemptionLimit, shiftExample } = contentFor(values);
  const nearest = nearestLevel(
    rows.map((row) => row.monthlyGrossSalary),
    monthlyGrossSalary,
  );
  const { extraPay } = shiftExample;

  return (
    <Band id="hora-extra" title="Quanto vale a hora extra com a semana de 42 horas">
      <p>
        Desde 16 de dezembro de 2026, a semana normal de trabalho tem no máximo 42 horas (
        <a
          href="https://www.planalto.gov.br/ccivil_03/constituicao/Emendas/Emc/emc141.htm"
          target="_blank"
          rel="noreferrer"
        >
          Emenda Constitucional 141/2026
        </a>
        ). O salário não diminui, e a hora vale mais: ele é dividido por {DIVISOR}, e não por{" "}
        {DIVISOR_BEFORE_EC_141} (
        <a
          href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2026/decreto/D13173.htm"
          target="_blank"
          rel="noreferrer"
        >
          Decreto 13.173/2026
        </a>
        , art. 5º). Em 16 de dezembro de 2027, o limite cai para 40 horas e a divisão passa a ser
        por {HOURLY_DIVISORS["40h"]}.
      </p>

      <ScrollRegion labelledBy="overtime-table-caption">
        <table>
          <caption id="overtime-table-caption" className="sr-only">
            Valor da hora normal e da hora extra por salário, e quanto sobra de {OVERTIME_HOURS}{" "}
            horas extras no mês
          </caption>
          <thead>
            <tr>
              <th scope="col">Salário</th>
              <th scope="col" className="text-right">
                Hora até 15/12/2026
              </th>
              <th scope="col" className="text-right">
                Hora agora
              </th>
              <th scope="col" className="text-right">
                Hora extra 50%
              </th>
              <th scope="col" className="text-right">
                Domingo ou feriado
              </th>
              <th scope="col" className="text-right">
                {OVERTIME_HOURS} horas extras no mês
              </th>
              <th scope="col" className="text-right">
                Quanto sobra delas
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.monthlyGrossSalary}
                data-yours={row.monthlyGrossSalary === nearest || undefined}
              >
                <th scope="row">{formatBRL(row.monthlyGrossSalary)}</th>
                <td className="text-right">{formatBRL(row.hourBefore)}</td>
                <td className="text-right">{formatBRL(row.hour)}</td>
                <td className="text-right">{formatBRL(row.overtimeHour)}</td>
                <td className="text-right">{formatBRL(row.doubleHour)}</td>
                <td className="text-right">{formatBRL(row.overtimeGross)}</td>
                <td className="text-right font-semibold">{formatBRL(row.overtimeNet)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <YourRowNote />
      <p className="text-muted-foreground">
        As {OVERTIME_HOURS} horas são a 50% e já somam o reflexo no descanso semanal. O que sobra é
        depois de INSS e imposto de renda, para quem não tem dependentes.
      </p>

      {atExemptionLimit ? (
        <>
          <h3>Perto de R$ 5.000, a hora extra rende menos</h3>
          <p>
            Quem ganha R$ 5.000 não tem imposto de renda retido. Com {OVERTIME_HOURS} horas extras,
            o mês passa desse limite e o imposto aparece: dos{" "}
            {formatBRL(atExemptionLimit.overtimeGross)} a mais, sobram{" "}
            {formatBRL(atExemptionLimit.overtimeNet)}.
          </p>
        </>
      ) : null}

      <h3>Adicional noturno, insalubridade e 12x36</h3>
      <ul>
        <li>
          <strong>Noturno:</strong> pelo menos {MIN_NIGHT_PREMIUM}% sobre a hora, das 22h às 5h. A
          hora da noite tem 52 minutos e 30 segundos, então 7 horas contam como 8 (CLT, art. 73).
        </li>
        <li>
          <strong>Insalubridade:</strong> 10%, 20% ou 40% do salário mínimo, conforme o grau (CLT,
          art. 192). Ela aumenta o valor da hora extra e da hora noturna (TST, OJ 47 da SDI-1 e
          Súmula 139).
        </li>
        <li>
          <strong>Descanso semanal:</strong> hora extra, domingo ou feriado trabalhado e trabalho
          noturno, quando frequentes, somam mais um sexto do que renderam (
          <a
            href="https://www.in.gov.br/web/dou/-/portaria-mte-n-2.041-de-19-de-novembro-de-2026-745783275"
            target="_blank"
            rel="noreferrer"
          >
            Portaria MTE 2.041/2026
          </a>
          , art. 11, § 7º).
        </li>
        <li>
          <strong>12x36:</strong> o salário do mês já cobre o descanso semanal, os feriados da
          escala e as horas depois das 5h (CLT, art. 59-A). A lei não diz por quanto dividir o
          salário nessa escala. Usamos {HOURLY_DIVISORS["12x36"]}, que corresponde à média de 42
          horas por semana.
        </li>
      </ul>
      <p>
        INSS e imposto de renda são cobrados sobre a soma. O vale-transporte continua sobre o
        salário sem os adicionais (Decreto 10.854/2021, art. 114).
      </p>

      {extraPay ? (
        <>
          <h3>Exemplo: plantão 12x36 à noite, com insalubridade</h3>
          <ol>
            <li>
              Salário de {formatBRL(SHIFT_SALARY)} e insalubridade de grau médio:{" "}
              {formatBRL(extraPay.hazardPay)}.
            </li>
            <li>
              Hora normal: a soma dividida por {extraPay.divisor}, ou {formatBRL(extraPay.baseHour)}
              .
            </li>
            <li>
              {EXTRA_PAY_DEFAULTS.shifts} plantões das 19h às 7h têm{" "}
              {formatNumber(extraPay.countedNightHours, 0)} horas noturnas. A {MIN_NIGHT_PREMIUM}%,
              são {formatBRL(extraPay.nightPay)}.
            </li>
            <li>
              Bruto do mês: {formatBRL(shiftExample.monthlyGrossPay)}. Líquido:{" "}
              {formatBRL(shiftExample.monthlyNetSalary)}, ou {formatBRL(shiftExample.extraPayNet)} a
              mais do que só com o salário.
            </li>
          </ol>
        </>
      ) : null}

      <h3>O que fica de fora</h3>
      <p>
        Periculosidade, hora extra feita entre 22h e 5h, trabalho rural e turno de revezamento têm
        regras próprias, que esta calculadora não faz. Se a convenção coletiva da sua categoria paga
        mais do que a lei, vale a convenção.
      </p>
    </Band>
  );
}
