import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { FormEnd, FormSection } from "@/components/calculator/CalculatorLayout";
import { CheckboxField, CurrencyInput, NumberInput } from "@/components/calculator/fields";
import { GuidedLayout } from "@/components/calculator/guide/GuidedLayout";
import { useFieldsFold } from "@/components/calculator/guide/useFieldsFold";
import { useGuide } from "@/components/calculator/guide/useGuide";
import { OutOfHundred, type Part } from "@/components/calculator/HundredSquares";
import { DisclaimerBox, YourRowNote } from "@/components/calculator/results";
import { ResultTape } from "@/components/calculator/ResultTape";
import {
  EXTRA_PAY_SECTION_ID,
  ExtraPayKey,
  ExtraPaySection,
} from "@/components/calculator/net-salary/ExtraPaySection";
import { extraPayRows, extraPayWarnings } from "@/components/calculator/net-salary/extraPayTape";
import { OvertimeTableSection } from "@/components/calculator/net-salary/OvertimeTableSection";
import { PayslipFinder, SalaryGuide } from "@/components/calculator/net-salary/SalaryGuide";
import { SALARY_STEPS, type SalaryStep } from "@/components/calculator/net-salary/salarySteps";
import { FAQSection, type FAQItem } from "@/components/calculator/FAQSection";
import { PayrollNotice } from "@/components/calculator/PayrollNotice";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { EXTRA_PAY_DEFAULTS, SALARY_DEFAULTS } from "@/data/calculator-defaults";
import { relatedPostsFor } from "@/data/calculators";
import { Band, Prose } from "@/components/layout/Prose";
import { formatBRL, formatNumber, formatPercent } from "@/lib/format";
import {
  FULL_TIME_WEEK,
  had44HourWeek,
  scheduleIn,
  usualScheduleIn,
  type ExtraPayInput,
} from "@/lib/calculators/extra-pay";
import { yearOf, type PayrollValues } from "@/lib/calculators/payroll-values";
import {
  buildNetSalaryTable,
  calculateNetSalary,
  simplifiedRouteCeiling,
  type NetSalaryInput,
  type NetSalaryResult,
} from "@/lib/calculators/salarioLiquido";
import { nearestLevel } from "@/lib/nearest";
import { BUILD_VALUES, oncePerValues, payrollNote, payrollPeriod } from "@/lib/payroll-view";
import { absoluteUrl } from "@/lib/site";
import { calculatorStructuredData } from "@/lib/structured-data";
import { usePayrollYear } from "@/lib/usePayrollYear";
import { usePersistedState } from "@/lib/usePersistedState";
import { ScrollRegion } from "@/components/layout/ScrollRegion";

// The year of the INSS table and not of the calendar: the title promises the table the page has.
const PAGE_TITLE = `Calculadora de Salário Líquido ${yearOf(BUILD_VALUES.inss)} com hora extra e noturno`;
const PAGE_DESCRIPTION =
  "Calcule o salário líquido com INSS e imposto de renda. Some hora extra, adicional noturno, insalubridade ou escala 12x36 e veja quanto chega ao bolso.";

const faqFor = (inssYear: number, simplifiedCeiling: number): FAQItem[] => [
  {
    question: "Qual é a diferença entre salário bruto e líquido?",
    answer:
      "Salário bruto é o valor antes dos descontos. Salário líquido é o que você recebe depois do INSS, do imposto de renda e de descontos como o vale-transporte. A diferença depende do salário: a tabela desta página mostra o líquido de cada faixa.",
  },
  {
    question: "Como funciona a retenção de IRPF na folha?",
    answer:
      "Seu empregador calcula e desconta o IRPF mensalmente (retenção na fonte). No final do ano, você declara e acerta: se reteve demais, recebe restituição; se reteve pouco, paga diferença.",
  },
  {
    question: "O INSS é obrigatório?",
    answer:
      "Sim. Empregados CLT pagam INSS de 7,5% a 14%, com cada alíquota aplicada só sobre a parte do salário dentro da sua faixa. É obrigatório para ter direito a benefícios (auxílio-doença, maternidade, aposentadoria).",
  },
  {
    question: "Vale refeição reduz meu imposto?",
    answer:
      "Não reduz o imposto do salário. O que acontece é que ele mesmo não é tributado: dentro do Programa de Alimentação do Trabalhador, não entra no salário de contribuição do INSS (Lei 6.321/1976, art. 3º), e a alimentação fornecida pelo empregador é isenta de imposto de renda (Lei 7.713/1988, art. 6º, I). Para saber quanto ele vale em salário, use a calculadora de benefícios fiscais.",
  },
  {
    question: "Dependentes reduzem meu desconto de IRPF?",
    answer:
      "Sim. Cada dependente reduz a base de cálculo do IRPF em R$ 2.275/ano (~R$ 189/mês). Filhos, cônjuge, pais a seu cargo contam como dependentes.",
  },
  {
    question: "Como reduzir meu desconto de IRPF?",
    answer:
      "Na folha, só reduzem a retenção os dependentes, a contribuição a previdência complementar do tipo PGBL e a pensão alimentícia judicial. A contribuição ao PGBL também sai do salário: o imposto pode cair, mas o líquido do mês diminui. Gastos com saúde e educação não entram no desconto mensal: eles reduzem o imposto no ajuste anual da declaração.",
  },
  {
    question: "Posso negociar um salário bruto maior?",
    answer:
      "Sim. Conhecendo a diferença bruto→líquido, você pode negociar melhor. Peça o salário bruto que resulta no líquido desejado, não ao contrário.",
  },
  {
    question: "O que é o desconto simplificado mensal?",
    answer: `É um desconto fixo de R$ 607,20 que a fonte pagadora pode usar no lugar das deduções legais (INSS, dependentes, previdência) quando ele for mais vantajoso para você, como prevê o art. 4º, § 2º, da Lei 9.250/1995. Com o INSS de ${inssYear} isso acontece, sem dependentes, para salários até cerca de R$ ${formatNumber(simplifiedCeiling, 0)}: abaixo disso o INSS é menor que R$ 607,20. A calculadora aplica sozinha o que for mais vantajoso.`,
  },
  {
    question: "Para a hora extra, o salário é dividido por 220, 210 ou 200?",
    answer:
      "Por 210, desde 16 de dezembro de 2026, para quem trabalha 42 horas por semana. Até o dia 15 era por 220. A partir de 16 de dezembro de 2027, com o limite de 40 horas, passa a ser por 200 (Decreto 13.173/2026, art. 5º). Quem já trabalha 40 horas ou menos usa um número menor, e vale o que for melhor para o empregado.",
  },
  {
    question: "Quem trabalha 12x36 recebe adicional noturno depois das 5h?",
    answer:
      "Pela lei, não: o art. 59-A da CLT considera essas horas compensadas. Entre 22h e 5h o adicional continua devido. A convenção coletiva da categoria pode garantir mais.",
  },
  {
    question: "A insalubridade é sobre o salário mínimo ou sobre o meu salário?",
    answer:
      "Sobre o salário mínimo: 10%, 20% ou 40%, conforme o grau (CLT, art. 192). Uma convenção coletiva pode usar uma base maior.",
  },
  {
    question: "O resultado da calculadora é garantido?",
    answer:
      "É uma estimativa educativa. Seu IRPF real pode variar conforme dependentes adicionados na declaração, deduções, e outras particularidades. Use como referência.",
  },
];

/** Gross salaries shown in the reference table, after the minimum wage. */
const TABLE_GROSS_SALARIES = [
  2000, 2500, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 7000, 8000, 10_000, 12_000, 15_000, 20_000,
];

/** What the page says beyond the visitor's own result. */
const contentFor = oncePerValues((values) => {
  const rows = buildNetSalaryTable([values.minimumWage.amount, ...TABLE_GROSS_SALARIES], values);
  const simplifiedCeiling = simplifiedRouteCeiling(values.inss);
  return {
    rows,
    atExemptionLimit: rows.find((row) => row.monthlyGrossSalary === 5000),
    example: calculateNetSalary({ ...SALARY_DEFAULTS, monthlyGrossSalary: 6000 }, values),
    simplifiedCeiling,
    faq: faqFor(yearOf(values.inss), simplifiedCeiling),
  };
});

interface TableSectionProps {
  values: PayrollValues;
  /** The visitor's salary, or null while the page only has its example. */
  monthlyGrossSalary: number | null;
}

function SalaryTableSection({ values, monthlyGrossSalary }: TableSectionProps) {
  const { rows, atExemptionLimit, example, simplifiedCeiling } = contentFor(values);
  const nearest = nearestLevel(
    rows.map((row) => row.monthlyGrossSalary),
    monthlyGrossSalary,
  );
  return (
    <Band
      id="tabela-salario-liquido"
      title={`Quanto sobra do salário ${payrollPeriod(values)}, faixa a faixa`}
    >
      <p>
        A tabela abaixo foi calculada pela própria calculadora desta página, para quem não tem
        dependentes, previdência complementar, vale-transporte nem contribuição sindical, e sem hora
        extra nem adicionais. Cada linha é exatamente o que você veria digitando aquele salário
        bruto no formulário acima.
      </p>

      <ScrollRegion labelledBy="salario-liquido-table-caption">
        <table>
          <caption id="salario-liquido-table-caption" className="sr-only">
            Salário líquido mensal {payrollPeriod(values)}, por salário bruto, sem dependentes
          </caption>
          <thead>
            <tr>
              <th scope="col">Salário bruto</th>
              <th scope="col" className="text-right">
                INSS
              </th>
              <th scope="col" className="text-right">
                Abatimento na base
              </th>
              <th scope="col" className="text-right">
                IR pela tabela
              </th>
              <th scope="col" className="text-right">
                Redução da lei
              </th>
              <th scope="col" className="text-right">
                IR retido
              </th>
              <th scope="col" className="text-right">
                Salário líquido
              </th>
              <th scope="col" className="text-right">
                Fica com você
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
                <td className="text-right">{formatBRL(row.inssWithheld)}</td>
                <td className="text-right">
                  {formatBRL(row.baseDeduction)}{" "}
                  <abbr
                    title={
                      row.deductionApplied === "simplified"
                        ? "desconto simplificado"
                        : "deduções legais"
                    }
                  >
                    {row.deductionApplied === "simplified" ? "S" : "L"}
                  </abbr>
                </td>
                <td className="text-right">{formatBRL(row.taxFromTable)}</td>
                <td className="text-right">{formatBRL(row.reductionLei15270)}</td>
                <td className="text-right">{formatBRL(row.estimatedIrpfWithheld)}</td>
                <td className="text-right font-semibold">{formatBRL(row.monthlyNetSalary)}</td>
                <td className="text-right">{formatPercent(row.netShare * 100)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <YourRowNote />
      <p className="text-muted-foreground">
        Valores mensais. S: desconto simplificado de R$ 607,20. L: deduções legais (INSS,
        dependentes e previdência). Em cada linha vale o que for mais vantajoso.
      </p>

      <h3>O que a tabela mostra</h3>
      <p>
        <strong>Até R$ 5.000, o imposto retido é zero.</strong> Não porque a tabela progressiva
        mudou: ela continua cobrando a partir de R$ 2.428,80 de base. É a redução mensal criada pela
        Lei 15.270/2025, de até R$ 312,89, que anula o imposto de quem ganha até R$ 5.000.
        {atExemptionLimit && (
          <>
            {" "}
            Na linha de R$ 5.000, a tabela produz {formatBRL(atExemptionLimit.taxFromTable)} e a
            redução tira exatamente {formatBRL(atExemptionLimit.reductionLei15270)}.
          </>
        )}
      </p>
      <p>
        <strong>Entre R$ 5.000 e R$ 7.350, a redução diminui aos poucos.</strong> Ela é calculada
        sobre o salário bruto, não sobre a base, e chega a zero em R$ 7.350. É por isso que a coluna
        "Fica com você" cai mais depressa nessa faixa do que acima dela: a cada aumento, a alíquota
        sobe e a redução encolhe ao mesmo tempo. Acima de R$ 7.350, vale só a tabela progressiva.
      </p>
      <p>
        <strong>
          Sem dependentes, o desconto simplificado vence até {formatBRL(simplifiedCeiling)}.
        </strong>{" "}
        A lei deixa abater da base mensal as deduções legais (INSS, dependentes e previdência
        complementar) ou um desconto fixo de R$ 607,20, o que for mais vantajoso para você (Lei
        9.250/1995, art. 4º, § 2º). Sem dependentes, o INSS só passa de R$ 607,20 a partir de{" "}
        {formatBRL(simplifiedCeiling)}; abaixo disso, o desconto simplificado retém menos imposto.
        Em R$ 5.000, é essa escolha que zera o imposto: só com o INSS como dedução, ainda sobraria
        imposto a reter. Com um dependente ou mais, as deduções legais já passam de R$ 607,20 em
        toda a faixa em que há imposto a pagar.
      </p>

      <h3>Exemplo: R$ 6.000 de salário bruto, sem dependentes</h3>
      <ol>
        <li>
          INSS: {formatBRL(example.inssWithheld)}, com cada alíquota aplicada só sobre a parte do
          salário dentro da sua faixa.
        </li>
        <li>
          Abatimento na base: o INSS ({formatBRL(example.legalDeductions)}) já é maior que o
          desconto simplificado de R$ 607,20, então valem as deduções legais. Base do imposto:{" "}
          {formatBRL(example.monthlyAssessableBase)}.
        </li>
        <li>
          Imposto pela tabela progressiva: {formatBRL(example.taxFromTable)} (alíquota de 27,5%
          menos a parcela de R$ 908,73).
        </li>
        <li>
          Redução da Lei 15.270/2025: R$ 978,62 − 0,133145 × R$ 6.000 ={" "}
          {formatBRL(example.reductionLei15270)}.
        </li>
        <li>
          Imposto retido: {formatBRL(example.estimatedIrpfWithheld)}. Salário líquido:{" "}
          {formatBRL(example.monthlyNetSalary)}, ou{" "}
          {formatPercent((example.monthlyNetSalary / 6000) * 100)} do bruto.
        </li>
      </ol>
    </Band>
  );
}

export const Route = createFileRoute("/calculadora-salario-liquido")({
  head: () => ({
    meta: [
      { title: `${PAGE_TITLE} | Calcule Brasil` },
      { name: "description", content: PAGE_DESCRIPTION },
      { property: "og:title", content: PAGE_TITLE },
      { property: "og:description", content: PAGE_DESCRIPTION },
      { property: "og:url", content: absoluteUrl("/calculadora-salario-liquido") },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/calculadora-salario-liquido") }],
    scripts: calculatorStructuredData({
      name: "Calculadora de Salário Líquido",
      description: PAGE_DESCRIPTION,
      url: absoluteUrl("/calculadora-salario-liquido"),
      applicationCategory: "FinanceApplication",
      faq: contentFor(BUILD_VALUES).faq,
    }),
  }),
  component: SalarioLiquidoCalculator,
});

/** The second line of the display: what the visitor added last to the salary says most. */
function secondaryResult(result: NetSalaryResult) {
  if (result.extraPay && result.extraPay.total > 0) {
    return {
      secondaryLabel: "Parte que veio dos adicionais",
      secondaryValue: formatBRL(result.extraPayNet),
    };
  }
  if (result.nonTaxableBenefits > 0) {
    return {
      secondaryLabel: "Total com benefícios não tributáveis",
      secondaryValue: formatBRL(result.totalMonthlyIncome),
    };
  }
  return {
    secondaryLabel: "Alíquota efetiva de IRPF",
    secondaryValue: formatPercent(result.effectiveIrpfRate, 2),
  };
}

interface ExtraPayState {
  isOpen: boolean;
  input: ExtraPayInput;
}

// Under a key of its own, so that the salary saved before this section existed is still read.
const EXTRA_PAY_KEY = "calculadoras-brasil:salario-liquido:adicionais:v1";
const EXTRA_PAY_CLOSED: ExtraPayState = { isOpen: false, input: EXTRA_PAY_DEFAULTS };

const GUIDE_KEY = "calculadoras-brasil:salario-liquido:passos:v1";

const isExample = (input: NetSalaryInput) =>
  (Object.keys(SALARY_DEFAULTS) as (keyof NetSalaryInput)[]).every(
    (field) => input[field] === SALARY_DEFAULTS[field],
  );

function SalarioLiquidoCalculator() {
  const [input, setInput] = usePersistedState<NetSalaryInput>(
    "salario-liquido-input-v4",
    SALARY_DEFAULTS,
  );
  const [extra, setExtra] = usePersistedState<ExtraPayState>(EXTRA_PAY_KEY, EXTRA_PAY_CLOSED);
  const payroll = usePayrollYear();
  const { values } = payroll;
  const note = payrollNote(payroll);
  const paymentYear = yearOf(values.minimumWage);
  const extraInput = useMemo<ExtraPayInput>(
    () => ({ ...extra.input, schedule: scheduleIn(paymentYear, extra.input.schedule) }),
    [extra.input, paymentYear],
  );
  const result = useMemo(
    () => calculateNetSalary({ ...input, extraPay: extra.isOpen ? extraInput : undefined }, values),
    [input, extra.isOpen, extraInput, values],
  );
  const extraPay = result.extraPay && result.extraPay.total > 0 ? result.extraPay : null;

  const guide = useGuide<SalaryStep>(GUIDE_KEY, {
    order: SALARY_STEPS,
    end: "done",
    hasSavedNumbers: !isExample(input) || result.extraPay !== null,
  });
  const fields = useFieldsFold();
  const [hasTyped, setHasTyped] = useState(false);
  // Typing the example's own salary makes it the visitor's too.
  const isOwn =
    hasTyped || guide.isAnswered("salary") || !isExample(input) || result.extraPay !== null;

  function restart() {
    setInput(SALARY_DEFAULTS);
    setExtra(EXTRA_PAY_CLOSED);
    setHasTyped(false);
    payroll.chooseLastYear(false);
    guide.restart();
  }

  function chooseLastYear(isChosen: boolean) {
    payroll.chooseLastYear(isChosen);
    const year = isChosen && payroll.lastYear !== null ? payroll.lastYear : payroll.year;
    const schedule = usualScheduleIn(year, extra.input.schedule);
    setExtra({ ...extra, input: { ...extra.input, schedule } });
  }

  const parts: Part[] = [
    {
      key: "net",
      label: "para você",
      value: result.monthlyNetSalary,
      color: "var(--color-chart-1)",
    },
    { key: "inss", label: "INSS", value: result.inssWithheld, color: "var(--color-chart-2)" },
    {
      key: "irpf",
      label: "imposto de renda",
      value: result.estimatedIrpfWithheld,
      color: "var(--color-chart-3)",
    },
    {
      key: "transport",
      label: "vale-transporte",
      value: result.transportAllowanceDeduction,
      color: "var(--color-chart-4)",
    },
    {
      key: "pension",
      label: "previdência",
      value: result.privatePensionDeduction,
      color: "var(--color-chart-5)",
    },
  ];

  return (
    <GuidedLayout
      title="Calculadora de Salário Líquido"
      description="Descubra quanto você realmente recebe após todos os descontos"
      guide={
        <SalaryGuide
          guide={guide}
          input={input}
          onChange={(changes) => {
            setHasTyped(true);
            setInput({ ...input, ...changes });
          }}
          overtimeHours={extra.isOpen ? extra.input.overtimeHours : 0}
          onOvertimeChange={(overtimeHours) =>
            setExtra({
              isOpen: extra.isOpen || overtimeHours > 0,
              // What was typed before the section was closed is out of the sum, and stays out.
              input: {
                ...(extra.isOpen
                  ? extraInput
                  : {
                      ...EXTRA_PAY_DEFAULTS,
                      schedule: payroll.isLastYearChosen
                        ? usualScheduleIn(paymentYear, FULL_TIME_WEEK)
                        : FULL_TIME_WEEK,
                    }),
                overtimeHours,
              },
            })
          }
          extraPay={extraPay}
          result={result}
          values={values}
          note={note}
          isOwn={isOwn}
          onOpenFields={(sectionId) => {
            if (sectionId === EXTRA_PAY_SECTION_ID) setExtra({ ...extra, isOpen: true });
            fields.openAt(sectionId);
          }}
          onRestart={restart}
        />
      }
      moves={guide.moves}
      fields={fields}
      notice={
        <PayrollNotice
          payroll={{ ...payroll, chooseLastYear }}
          lastYearQuestion={(year) =>
            `É sobre um mês de ${year}? Vale para o salário de dezembro pago em janeiro, férias, rescisão e atrasados daquele ano.`
          }
        />
      }
      finder={<PayslipFinder values={values} />}
      isTapeOut={fields.isOpen || guide.isAnswered("salary") || guide.step !== "salary"}
      tapeSummary={
        isOwn
          ? "Ver a conta inteira"
          : `Ver o exemplo de quem ganha ${formatBRL(SALARY_DEFAULTS.monthlyGrossSalary)}`
      }
      result={{
        title: isOwn ? "Seu Salário Líquido" : "Exemplo: Salário Líquido",
        value: formatBRL(result.monthlyNetSalary),
        description: "Salário líquido mensal",
        ...secondaryResult(result),
        note,
      }}
      form={
        <>
          <FormSection
            title="Dados salariais"
            description="Informe seu salário bruto e situação pessoal"
          >
            <CurrencyInput
              label="Salário bruto mensal"
              placeholder="Ex: 5000"
              value={input.monthlyGrossSalary}
              onChange={(value) => setInput({ ...input, monthlyGrossSalary: value })}
              hint="Valor antes de qualquer desconto"
            />
            <NumberInput
              label="Número de dependentes"
              placeholder="0"
              value={input.dependants}
              onChange={(value) => setInput({ ...input, dependants: value })}
              min={0}
              max={10}
              hasStepper
              hint="Filhos até 21 anos (ou 24 se estudante), cônjuge, pais"
            />
            <ExtraPayKey
              isOpen={extra.isOpen}
              onToggle={() => setExtra({ ...extra, isOpen: !extra.isOpen })}
            />
          </FormSection>

          {extra.isOpen ? (
            <ExtraPaySection
              has44HourWeek={had44HourWeek(paymentYear)}
              input={extraInput}
              onChange={(changed) => setExtra({ ...extra, input: changed })}
            />
          ) : null}

          <FormSection
            title="Deduções da retenção mensal (opcional)"
            description="O que a lei deixa abater da base do imposto retido na folha"
          >
            <CurrencyInput
              label="Previdência complementar mensal (PGBL)"
              placeholder="0"
              value={input.monthlyPrivatePension}
              onChange={(value) => setInput({ ...input, monthlyPrivatePension: value })}
              hint="Sai do líquido e vai para o plano. Pode reduzir o imposto do mês; o VGBL não reduz."
            />
            <p className="field-hint !mt-0 sm:self-center">
              Gastos com saúde e educação não entram no desconto mensal da folha: eles reduzem o
              imposto no ajuste anual. Para simular esse efeito, use a{" "}
              <a href="/calculadora-irpf-2026" className="link">
                calculadora de IRPF
              </a>
              .
            </p>
          </FormSection>

          <FormSection
            title="Benefícios e descontos"
            description="Vale refeição, transporte, sindicato"
          >
            <CurrencyInput
              label="Vale-refeição ou alimentação por mês"
              value={input.monthlyMealAllowance}
              onChange={(value) => setInput({ ...input, monthlyMealAllowance: value })}
              hint="O valor creditado. Não sai do salário e não entra no imposto."
            />
            <CurrencyInput
              label="Custo mensal do transporte (vale-transporte)"
              value={input.monthlyTransportCost}
              onChange={(value) => setInput({ ...input, monthlyTransportCost: value })}
              hint="O desconto é de até 6% do salário, sem passar desse custo (Lei 7.418/1985). Deixe 0 se não recebe."
            />
            <div className="sm:col-span-2">
              <CheckboxField
                label="Autorizei a contribuição sindical (um dia de salário, descontado só em março)"
                checked={input.hasUnionDue}
                onChange={(checked) => setInput({ ...input, hasUnionDue: checked })}
              />
            </div>
          </FormSection>

          <FormEnd onReset={restart} />
        </>
      }
      tape={
        <ResultTape
          isFresh={guide.moves > 0}
          sections={[
            {
              title: "Detalhamento mensal",
              rows: [
                {
                  label: "Salário bruto",
                  value: formatBRL(result.monthlyGrossSalary),
                },
                ...(extraPay
                  ? [
                      ...extraPayRows(result.monthlyGrossSalary, extraInput, extraPay, values),
                      {
                        label: "Bruto do mês",
                        value: formatBRL(result.monthlyGrossPay),
                        isFinal: true,
                      },
                    ]
                  : []),
                {
                  label: "Desconto INSS (7,5% a 14%)",
                  value: `- ${formatBRL(result.inssWithheld)}`,
                  subtext: "Contribuição para seguridade social",
                },
                {
                  label: "Abatimento na base do IR",
                  value: formatBRL(
                    result.deductionApplied === "simplified"
                      ? result.simplifiedDeduction
                      : result.legalDeductions,
                  ),
                  subtext:
                    result.deductionApplied === "simplified"
                      ? `Desconto simplificado, mais vantajoso que as deduções legais (${formatBRL(result.legalDeductions)}). Reduz só a base do imposto, não sai do salário.`
                      : `Deduções legais (INSS, dependentes e previdência), mais vantajosas que o desconto simplificado (${formatBRL(result.simplifiedDeduction)}). Esta linha mostra só o que sai da base do imposto.`,
                },
                {
                  label: "Desconto IRPF (retenção)",
                  value: `- ${formatBRL(result.estimatedIrpfWithheld)}`,
                  subtext: `Alíquota efetiva: ${formatPercent(result.effectiveIrpfRate)}`,
                },
                {
                  label: "Desconto vale transporte",
                  value:
                    result.transportAllowanceDeduction > 0
                      ? `- ${formatBRL(result.transportAllowanceDeduction)}`
                      : "R$ 0",
                },
                ...(result.privatePensionDeduction > 0
                  ? [
                      {
                        label: "Previdência complementar (PGBL)",
                        value: `- ${formatBRL(result.privatePensionDeduction)}`,
                        subtext:
                          result.privatePensionTaxSaving > 0
                            ? `Vai para o seu plano e reduz o imposto do mês em ${formatBRL(result.privatePensionTaxSaving)}.`
                            : "Vai para o seu plano. Neste salário, não reduz o imposto do mês.",
                      },
                    ]
                  : []),
                {
                  label: "Salário líquido",
                  value: formatBRL(result.monthlyNetSalary),
                  isFinal: true,
                },
                ...(extraPay
                  ? [
                      {
                        label: "Parte que veio dos adicionais",
                        value: formatBRL(result.extraPayNet),
                        subtext: `Eles somaram ${formatBRL(extraPay.total)} ao bruto. A diferença foi para INSS e imposto de renda.`,
                      },
                    ]
                  : []),
                ...(result.unionDueInMarch > 0
                  ? [
                      {
                        label: "Contribuição sindical (só em março)",
                        value: `- ${formatBRL(result.unionDueInMarch)}`,
                        subtext:
                          "Um dia de salário, descontado uma vez por ano da folha de março (CLT, arts. 580 e 582).",
                      },
                    ]
                  : []),
                {
                  label: "Benefícios não tributáveis (vale refeição)",
                  value: formatBRL(result.nonTaxableBenefits),
                  subtext: "Não entra no imposto de renda",
                },
                {
                  label: "Ganho total mensal",
                  value: formatBRL(result.totalMonthlyIncome),
                  isFinal: true,
                },
              ],
            },
          ]}
          warnings={[
            ...(note ? [note] : []),
            ...(result.privatePensionExceedsSalary
              ? [
                  "A contribuição ao PGBL é maior do que sobra do salário. Confira se você digitou o valor de um mês, e não o do ano.",
                ]
              : []),
            ...(result.extraPay ? extraPayWarnings(extraInput, result.extraPay) : []),
          ]}
          copyText={`Salário líquido: ${formatBRL(result.monthlyNetSalary)}`}
          share={{
            title: `Meu salário líquido ${yearOf(values.inss)}`,
            text: `Calculei que meu salário líquido é ${formatBRL(result.monthlyNetSalary)} (bruto de ${formatBRL(result.monthlyGrossPay)})`,
          }}
        />
      }
      side={
        <>
          <OutOfHundred parts={parts} />
          <DisclaimerBox>
            <Prose>
              <p>
                Esta calculadora estima seu salário líquido com a{" "}
                <a href={values.inss.sourceUrl} target="_blank" rel="noreferrer">
                  tabela do INSS de {yearOf(values.inss)}
                </a>{" "}
                e o{" "}
                <a href={values.minimumWage.sourceUrl} target="_blank" rel="noreferrer">
                  salário mínimo de {yearOf(values.minimumWage)}
                </a>
                . Seu valor real pode variar conforme:
              </p>
              <ul>
                <li>Ajustes de IRPF na declaração anual (dependentes, deduções reais)</li>
                <li>Vale transporte individual (varia por cidade)</li>
                <li>Contribuições adicionais (Vale Refeição, Convênios)</li>
                <li>Bônus e complementos salariais</li>
              </ul>
              <p>
                Esta página calcula a <strong>retenção mensal na folha</strong>, com a tabela mensal
                e a redução mensal da Lei 15.270/2025. A{" "}
                <a href="/calculadora-irpf-2026">calculadora de IRPF</a> faz a conta anual, que tem
                tabela e redução próprias — por isso os dois resultados não batem exatamente para a
                mesma pessoa. A diferença é acertada no ajuste da declaração.
              </p>
              <p>Use como referência. Verifique seu contracheque para valores exatos.</p>
            </Prose>
          </DisclaimerBox>
        </>
      }
    >
      <SalaryTableSection
        values={values}
        monthlyGrossSalary={isOwn ? input.monthlyGrossSalary : null}
      />
      <OvertimeTableSection
        values={values}
        monthlyGrossSalary={isOwn ? input.monthlyGrossSalary : null}
      />
      <FAQSection items={contentFor(values).faq} />
      <RelatedCalculators excludeSlug="salario-liquido" />
      <RelatedPosts slugs={relatedPostsFor("salario-liquido")} />
    </GuidedLayout>
  );
}
