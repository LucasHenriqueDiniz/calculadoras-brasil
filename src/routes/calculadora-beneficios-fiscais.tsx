import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { CompareBars } from "@/components/calculator/CompareBars";
import { CalculatorLayout, FormEnd, FormSection } from "@/components/calculator/CalculatorLayout";
import { CurrencyInput } from "@/components/calculator/fields";
import { DisclaimerBox, YourRowNote } from "@/components/calculator/results";
import { ResultTape } from "@/components/calculator/ResultTape";
import { FAQSection } from "@/components/calculator/FAQSection";
import { PayrollNotice } from "@/components/calculator/PayrollNotice";
import { RelatedCalculators } from "@/components/calculator/RelatedCalculators";
import { RelatedPosts } from "@/components/calculator/RelatedPosts";
import { BENEFITS_DEFAULTS } from "@/data/calculator-defaults";
import { relatedPostsFor } from "@/data/calculators";
import { formatBRL } from "@/lib/format";
import {
  buildBenefitEquivalenceTable,
  calculateTaxFreeBenefits,
  type TaxFreeBenefitsInput,
} from "@/lib/calculators/beneficiosFiscais";
import type { PayrollValues } from "@/lib/calculators/payroll-values";
import { Prose } from "@/components/layout/Prose";
import { nearestLevel } from "@/lib/nearest";
import { oncePerValues, payrollNote, payrollPeriod } from "@/lib/payroll-view";
import { absoluteUrl } from "@/lib/site";
import { calculatorStructuredData } from "@/lib/structured-data";
import { usePayrollYear } from "@/lib/usePayrollYear";
import { usePersistedState } from "@/lib/usePersistedState";
import { ScrollRegion } from "@/components/layout/ScrollRegion";

/** The page's table: R$ 800 of meal benefit, at each salary. */
const TABLE_BENEFIT = 800;
const equivalenceRowsFor = oncePerValues((values) =>
  buildBenefitEquivalenceTable(
    [values.minimumWage.amount, 3000, 5000, 6500, 8000, 12_000, 20_000],
    TABLE_BENEFIT,
    values,
  ),
);

function percent(share: number): string {
  return `${(share * 100).toFixed(0)}%`;
}

const DESCRIPTION =
  "Quanto valem de verdade vale-refeição, vale-alimentação e vale-transporte: veja o equivalente em salário bruto necessário para chegar ao mesmo líquido.";

const FAQ = [
  {
    question: "Vale-refeição e vale-transporte reduzem o IRPF?",
    answer:
      "Eles não entram na base de cálculo do IRPF nem do INSS quando concedidos nas condições previstas na legislação, então o efeito prático é o mesmo de uma renda isenta. Não é uma dedução na declaração: é um valor que simplesmente não é tributado, por isso um benefício de R$ 500 costuma valer mais que R$ 500 de aumento salarial.",
  },
  {
    question: "Existe um limite de valor para o vale-refeição?",
    answer:
      "Não há um teto em reais fixado em lei para a concessão. O que a legislação define são as condições de natureza não salarial do benefício, hoje concentradas nas regras do Programa de Alimentação do Trabalhador e nas alterações trazidas pela Lei 14.442/2022 — entre elas a exigência de que o valor seja usado apenas para alimentação. Valores muito acima do padrão de mercado da função podem ser questionados como salário disfarçado.",
  },
  {
    question: "Como funciona o desconto do vale-transporte?",
    answer:
      "A empresa pode descontar do empregado até 6% do salário-base a título de vale-transporte, e arca com o que exceder esse percentual. Se o custo total do deslocamento for menor que 6% do salário, o desconto fica limitado ao custo real. O benefício é de adesão opcional: o empregado pode recusá-lo.",
  },
  {
    question: "Vale-refeição e vale-alimentação são a mesma coisa?",
    answer:
      "Não. O vale-refeição destina-se a refeições prontas em restaurantes e similares, e o vale-alimentação à compra de gêneros em supermercados. Desde a Lei 14.442/2022 os valores não podem ser desviados para outras finalidades, e a portabilidade entre operadoras de cartão foi facilitada.",
  },
  {
    question: "Vale a pena trocar benefício por aumento de salário?",
    answer:
      "Quase nunca em valores equivalentes. Como o benefício não sofre incidência de INSS nem de IRPF, seria preciso um aumento bruto consideravelmente maior para chegar ao mesmo líquido — é exatamente esse número que a calculadora mostra. Por outro lado, salário maior aumenta a base de FGTS, 13º, férias e da futura aposentadoria, o que o benefício não faz.",
  },
];

export const Route = createFileRoute("/calculadora-beneficios-fiscais")({
  head: () => ({
    meta: [
      { title: "Calculadora Benefícios Fiscais | Calcule Brasil" },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: "Calculadora Benefícios Fiscais" },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:url", content: absoluteUrl("/calculadora-beneficios-fiscais") },
    ],
    links: [{ rel: "canonical", href: absoluteUrl("/calculadora-beneficios-fiscais") }],
    scripts: calculatorStructuredData({
      name: "Calculadora Benefícios Fiscais",
      description: DESCRIPTION,
      path: "/calculadora-beneficios-fiscais",
      applicationCategory: "FinanceApplication",
      faq: FAQ,
    }),
  }),
  component: Calculator,
});

function Calculator() {
  const [input, setInput] = usePersistedState<TaxFreeBenefitsInput>(
    "beneficios-input-v3",
    BENEFITS_DEFAULTS,
  );
  const payroll = usePayrollYear();
  const { values } = payroll;
  const note = payrollNote(payroll);
  const result = useMemo(() => calculateTaxFreeBenefits(input, values), [input, values]);

  const summary = `Meus benefícios de ${formatBRL(result.monthlyBenefitTotal)} por mês valem um aumento bruto de ${formatBRL(result.equivalentGrossRaise)}.`;

  return (
    <CalculatorLayout
      title="Calculadora Benefícios Fiscais"
      description="Simule economia com vale refeição, transporte e outros benefícios"
      result={{
        title: "Quanto os benefícios valem em salário",
        value: formatBRL(result.equivalentGrossRaise),
        description: "De aumento bruto para ter o mesmo dinheiro",
        secondaryLabel: "Valor dos benefícios por mês, sem desconto",
        secondaryValue: formatBRL(result.monthlyBenefitTotal),
        note,
      }}
      notice={<PayrollNotice payroll={payroll} />}
      form={
        <>
          <FormSection title="Salário e benefícios" description="Valores mensais">
            <CurrencyInput
              label="Salário bruto mensal"
              value={input.monthlyGrossSalary}
              onChange={(v) => setInput({ ...input, monthlyGrossSalary: v })}
              hint="Define os 6% do vale-transporte e quanto um aumento pagaria de INSS e IR"
            />
            <CurrencyInput
              label="Vale-refeição ou vale-alimentação mensal"
              value={input.monthlyMealAllowance}
              onChange={(v) => setInput({ ...input, monthlyMealAllowance: v })}
              hint="O valor que a empresa credita no cartão por mês"
            />
            <CurrencyInput
              label="Custo mensal do transporte público até o trabalho"
              value={input.monthlyTransportCost}
              onChange={(v) => setInput({ ...input, monthlyTransportCost: v })}
              hint="O total das passagens do mês, antes do vale-transporte"
            />
          </FormSection>
          <FormEnd onReset={() => setInput(BENEFITS_DEFAULTS)} />
        </>
      }
      tape={
        <ResultTape
          sections={[
            {
              title: "Detalhes",
              rows: [
                {
                  label: "Vale-refeição ou alimentação",
                  value: formatBRL(result.monthlyMealAllowance),
                  subtext: "Sem INSS nem imposto de renda",
                },
                {
                  label: "Vale-transporte: parte da empresa",
                  value: formatBRL(result.transportEmployerShare),
                  subtext: `Você paga ${formatBRL(result.transportEmployeeShare)}, até 6% do salário`,
                },
                {
                  label: "Total que os benefícios valem",
                  value: formatBRL(result.monthlyBenefitTotal),
                  subtext: `${formatBRL(result.annualBenefitTotal)} por ano`,
                },
                {
                  label: "INSS e IR que um aumento pagaria",
                  value: formatBRL(result.taxesOnEquivalentRaise),
                  subtext: "Na sua faixa de salário",
                },
                {
                  label: "Aumento bruto equivalente",
                  value: formatBRL(result.equivalentGrossRaise),
                  subtext: "Quanto o salário teria de subir para sobrar o mesmo",
                  isFinal: true,
                },
              ],
            },
          ]}
          warnings={note ? [note] : []}
          copyText={summary}
          share={{ title: "Calculadora Benefícios Fiscais", text: summary }}
        />
      }
      side={
        <>
          <CompareBars
            title="O mesmo dinheiro no bolso"
            bars={[
              { label: "Benefícios por mês", value: result.monthlyBenefitTotal },
              {
                label: "Aumento bruto equivalente",
                value: result.equivalentGrossRaise,
                isMain: true,
              },
            ]}
          />
          <DisclaimerBox>
            <p>
              A estimativa considera que os benefícios são concedidos nas condições que afastam INSS
              e imposto de renda: o vale-refeição dentro do Programa de Alimentação do Trabalhador
              (Lei 6.321/1976) e o vale-transporte pela Lei 7.418/1985. O aumento equivalente é
              calculado pela calculadora de salário líquido, sem dependentes. Regras específicas de
              convenção coletiva, benefícios pagos em dinheiro e situações em que a verba é
              considerada de natureza salarial podem mudar o resultado. Trata-se de conteúdo
              educativo, não de orientação tributária individual.
            </p>
          </DisclaimerBox>
        </>
      }
    >
      <EquivalenceSection values={values} monthlyGrossSalary={input.monthlyGrossSalary} />
      <FAQSection items={FAQ} />
      <RelatedCalculators excludeSlug="beneficios-fiscais" />
      <RelatedPosts slugs={relatedPostsFor("beneficios-fiscais")} />
    </CalculatorLayout>
  );
}

function EquivalenceSection({
  values,
  monthlyGrossSalary,
}: {
  values: PayrollValues;
  monthlyGrossSalary: number;
}) {
  const rows = equivalenceRowsFor(values);
  const at5000 = rows.find((row) => row.monthlyGrossSalary === 5000);
  const nearest = nearestLevel(
    rows.map((row) => row.monthlyGrossSalary),
    monthlyGrossSalary,
  );
  return (
    <Prose>
      <h2>Quanto aumento vale um vale-refeição, em cada salário</h2>
      <p>
        A tabela abaixo foi calculada pela própria calculadora para {formatBRL(TABLE_BENEFIT)} por
        mês de vale-refeição. A coluna do aumento mostra quanto o salário bruto teria de subir para
        sobrar a mesma quantia depois do INSS e do imposto de renda.
      </p>
      <ScrollRegion labelledBy="beneficios-fiscais-table-caption">
        <table>
          <caption id="beneficios-fiscais-table-caption" className="sr-only">
            Aumento bruto equivalente a R$ 800 de vale-refeição, por salário,{" "}
            {payrollPeriod(values)}
          </caption>
          <thead>
            <tr>
              <th scope="col">Salário bruto</th>
              <th scope="col" className="text-right">
                Benefício
              </th>
              <th scope="col" className="text-right">
                Aumento equivalente
              </th>
              <th scope="col" className="text-right">
                A mais que o benefício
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
                <td className="text-right">{formatBRL(row.monthlyBenefitTotal)}</td>
                <td className="text-right font-semibold">{formatBRL(row.equivalentGrossRaise)}</td>
                <td className="text-right">{percent(row.premium)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollRegion>
      <YourRowNote />
      <p>
        A diferença depende da faixa. Até cerca de R$ 5.000, a redução da Lei 15.270/2025 isenta o
        salário do imposto de renda, e o aumento só paga INSS. Logo acima, cada real de aumento paga
        INSS e imposto de renda e ainda encolhe essa redução, que vai sumindo até R$ 7.350. Por
        isso, para quem ganha {formatBRL(at5000?.monthlyGrossSalary ?? 5000)},{" "}
        {formatBRL(TABLE_BENEFIT)} de vale-refeição valem{" "}
        {formatBRL(at5000?.equivalentGrossRaise ?? 0)} de aumento. Acima do teto do INSS, só o
        imposto de renda incide. Em contrapartida, salário maior aumenta também o FGTS, o 13º e as
        férias, o que o benefício não faz.
      </p>
    </Prose>
  );
}
