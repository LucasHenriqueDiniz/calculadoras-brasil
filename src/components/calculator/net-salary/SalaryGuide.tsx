import { Plus, RotateCcw } from "lucide-react";
import {
  AnswerKey,
  Ask,
  AskMove,
  AskResult,
  NumberStep,
  SeeTapeKey,
  SkipKeys,
  YesNoKeys,
} from "@/components/calculator/guide/Ask";
import { Finder } from "@/components/calculator/guide/Finder";
import type { Guide } from "@/components/calculator/guide/useGuide";
import { FIELDS_ID } from "@/components/calculator/guide/useFieldsFold";
import { EXTRA_PAY_SECTION_ID } from "@/components/calculator/net-salary/ExtraPaySection";
import { SALARY_DEFAULTS } from "@/data/calculator-defaults";
import {
  calculateNetSalary,
  type NetSalaryInput,
  type NetSalaryResult,
} from "@/lib/calculators/salarioLiquido";
import type { ExtraPayResult } from "@/lib/calculators/extra-pay";
import type { PayrollValues } from "@/lib/calculators/payroll-values";
import { formatBRL, formatPlain } from "@/lib/format";
import { oncePerValues } from "@/lib/payroll-view";
import { SALARY_STEPS, discountsInWords, type SalaryStep } from "./salarySteps";

const NEXT_KEY: Partial<Record<SalaryStep, string>> = {
  dependants: "Próximo: dependentes",
  transport: "Próximo: vale-transporte",
  overtime: "Próximo: hora extra",
  done: "Ver o resultado",
};

const MAX_DEPENDANTS = 10;
const exampleFor = oncePerValues((values) => calculateNetSalary(SALARY_DEFAULTS, values));

/** Until something is typed, the only figure on the display, and it says whose it is. */
function ExampleAnswer({ values }: { values: PayrollValues }) {
  const example = exampleFor(values);
  return (
    <p className="ask-example">
      <b>Exemplo:</b> bruto de {formatBRL(example.monthlyGrossSalary)}, líquido de{" "}
      {formatBRL(example.monthlyNetSalary)}.
    </p>
  );
}

export function PayslipFinder({ values }: { values: PayrollValues }) {
  const example = exampleFor(values);
  return (
    <Finder
      title="Onde achar no holerite (contracheque)"
      document="Holerite"
      rows={[
        {
          label: "Salário base",
          value: formatBRL(example.monthlyGrossSalary),
          isMarked: true,
        },
        { label: "Desconto INSS", value: `- ${formatBRL(example.inssWithheld)}` },
        { label: "Líquido a receber", value: formatBRL(example.monthlyNetSalary) },
      ]}
    />
  );
}

interface SalaryGuideProps {
  guide: Guide<SalaryStep>;
  input: NetSalaryInput;
  onChange: (changes: Partial<NetSalaryInput>) => void;
  overtimeHours: number;
  onOvertimeChange: (hours: number) => void;
  /** What overtime, night work, hazard pay and 12x36 add, or null when they add nothing. */
  extraPay: ExtraPayResult | null;
  result: NetSalaryResult;
  values: PayrollValues;
  /** What limits the result today, under it on the display. */
  note: string | null;
  /** The salary is the visitor's, and no longer the example's. */
  isOwn: boolean;
  onOpenFields: (sectionId: string) => void;
  onRestart: () => void;
}

export function SalaryGuide({
  guide,
  input,
  onChange,
  overtimeHours,
  onOvertimeChange,
  extraPay,
  result,
  values,
  note,
  isOwn,
  onOpenFields,
  onRestart,
}: SalaryGuideProps) {
  const { step, go, complete } = guide;
  const net = isOwn ? (
    <AskResult label="Seu salário líquido" value={formatBRL(result.monthlyNetSalary)}>
      {note ? <p>{note}</p> : null}
    </AskResult>
  ) : (
    <ExampleAnswer values={values} />
  );
  // Beyond the overtime that has a step of its own.
  const hasAllowances =
    extraPay !== null && extraPay.hazardPay + extraPay.doublePay + extraPay.nightPay > 0;
  const openExtraPay = () => onOpenFields(EXTRA_PAY_SECTION_ID);
  const placeOf = (question: (typeof SALARY_STEPS)[number]) =>
    `Passo ${SALARY_STEPS.indexOf(question) + 1} de ${SALARY_STEPS.length}`;
  const nextKey = (question: SalaryStep) => NEXT_KEY[guide.after(question)];

  switch (step) {
    case "dependants":
      return (
        <Ask
          place={placeOf("dependants")}
          title="Dependentes"
          help="Tem filhos até 21 anos (24 se estudam), marido, esposa ou pais que dependem de você?"
          answer={net}
        >
          <YesNoKeys
            onYes={() => go("dependants-count")}
            onNo={() => {
              onChange({ dependants: 0 });
              complete("dependants");
            }}
          />
          <SkipKeys onBack={() => go("salary")} onSkip={guide.finish} />
        </Ask>
      );

    case "dependants-count":
      return (
        <Ask
          place={placeOf("dependants")}
          title="Número de dependentes"
          help="Toque na quantidade."
          answer={net}
        >
          <div className="ask-counts">
            {Array.from({ length: MAX_DEPENDANTS }, (_, i) => i + 1).map((count) => (
              <button
                key={count}
                type="button"
                className="key"
                aria-pressed={input.dependants === count}
                onClick={() => {
                  onChange({ dependants: count });
                  complete("dependants");
                }}
              >
                {count}
              </button>
            ))}
          </div>
          <AskMove onBack={() => go("dependants")} />
        </Ask>
      );

    case "transport":
      return (
        <Ask
          place={placeOf("transport")}
          title="Vale-transporte"
          help="Você recebe? O desconto é de até 6% do salário."
          answer={net}
        >
          <YesNoKeys
            onYes={() => go("transport-cost")}
            onNo={() => {
              onChange({ monthlyTransportCost: 0 });
              complete("transport");
            }}
          />
          <SkipKeys onBack={() => go("dependants")} onSkip={guide.finish} />
        </Ask>
      );

    case "transport-cost":
      return (
        <NumberStep
          key={step}
          place={placeOf("transport")}
          title="Custo mensal do transporte"
          help="Some as passagens de ida e volta do mês inteiro."
          prefix="R$"
          value={input.monthlyTransportCost}
          onChange={(value) => onChange({ monthlyTransportCost: value })}
          answer={net}
          nextLabel={nextKey("transport")}
          onNext={() => complete("transport")}
          onBack={() => go("transport")}
        />
      );

    case "overtime":
      return (
        <Ask
          place={placeOf("overtime")}
          title="Hora extra"
          help="Você fez neste mês? Conte só as horas a mais em dia de trabalho."
          answer={net}
        >
          <YesNoKeys
            onYes={() => go("overtime-hours")}
            onNo={() => {
              onOvertimeChange(0);
              complete("overtime");
            }}
          />
          <SkipKeys onBack={() => go("transport")} onSkip={guide.finish} />
        </Ask>
      );

    case "overtime-hours":
      return (
        <NumberStep
          key={step}
          place={placeOf("overtime")}
          title="Horas extras a 50%"
          help="Quantas no mês inteiro? Domingo e feriado ficam em Mais opções."
          suffix="horas"
          max={200}
          value={overtimeHours}
          onChange={onOvertimeChange}
          answer={net}
          nextLabel={nextKey("overtime")}
          onNext={() => complete("overtime")}
          onBack={() => go("overtime")}
        />
      );

    case "more":
      return (
        <Ask
          title="Mais opções"
          help="Preencha só o que você tem. O resto pode ficar como está."
          answer={net}
        >
          <AnswerKey
            label="Vale-refeição ou alimentação"
            value={formatBRL(input.monthlyMealAllowance)}
            onChange={() => go("meal")}
          />
          <AnswerKey
            label="Previdência complementar (PGBL)"
            value={formatBRL(input.monthlyPrivatePension)}
            onChange={() => go("pension")}
          />
          <AnswerKey
            label="Noturno, insalubridade, domingo ou 12x36"
            value={hasAllowances ? "Já somados" : "Não somados"}
            onChange={openExtraPay}
          />
          <button
            type="button"
            className="key answer-key"
            role="switch"
            aria-checked={input.hasUnionDue}
            onClick={() => onChange({ hasUnionDue: !input.hasUnionDue })}
          >
            <span>
              <span>Contribuição sindical, só em março</span>
              <b>{input.hasUnionDue ? "Autorizei" : "Não autorizei"}</b>
            </span>
          </button>
          <button type="button" className="key" onClick={() => onOpenFields(FIELDS_ID)}>
            Ver todos os campos
          </button>
          <AskMove onNext={() => go("done")} label="Ver o resultado" />
        </Ask>
      );

    case "meal":
      return (
        <NumberStep
          key={step}
          title="Vale-refeição ou alimentação por mês"
          help="O valor creditado no cartão. Não sai do salário."
          prefix="R$"
          value={input.monthlyMealAllowance}
          onChange={(value) => onChange({ monthlyMealAllowance: value })}
          answer={
            <AskResult
              label="Líquido com o vale-refeição"
              value={formatBRL(result.totalMonthlyIncome)}
            />
          }
          nextLabel="Pronto"
          onNext={() => go("more")}
          onBack={() => go("more")}
        />
      );

    case "pension":
      return (
        <NumberStep
          key={step}
          title="Previdência complementar mensal (PGBL)"
          help="Só a que é descontada no holerite. Pode reduzir o imposto do mês; o VGBL não reduz."
          prefix="R$"
          value={input.monthlyPrivatePension}
          onChange={(value) => onChange({ monthlyPrivatePension: value })}
          answer={net}
          nextLabel="Pronto"
          onNext={() => go("more")}
          onBack={() => go("more")}
        />
      );

    case "done":
      return (
        <Ask
          title="Seu salário líquido"
          help="É o que cai na sua conta no mês."
          answer={
            <AskResult value={formatBRL(result.monthlyNetSalary)}>
              <p>{discountsInWords(result)}</p>
              {note ? <p>{note}</p> : null}
            </AskResult>
          }
        >
          <p className="ask-keys-title">Toque no que quiser mudar</p>
          <AnswerKey
            label="Salário bruto mensal"
            value={formatBRL(input.monthlyGrossSalary)}
            onChange={() => go("salary")}
          />
          <AnswerKey
            label="Dependentes"
            value={input.dependants === 0 ? "Nenhum" : String(input.dependants)}
            onChange={() => go("dependants")}
          />
          <AnswerKey
            label="Vale-transporte"
            value={
              input.monthlyTransportCost > 0 ? formatBRL(input.monthlyTransportCost) : "Não recebo"
            }
            onChange={() => go("transport")}
          />
          <AnswerKey
            label="Hora extra"
            value={overtimeHours > 0 ? `${formatPlain(overtimeHours)} horas` : "Não fiz"}
            onChange={() => go("overtime")}
          />
          {hasAllowances ? (
            <AnswerKey
              label="Hora extra e adicionais"
              value={`+ ${formatBRL(extraPay.total)}`}
              onChange={openExtraPay}
            />
          ) : null}
          <SeeTapeKey />
          <div className="ask-pair">
            <button type="button" className="key key-mint" onClick={() => go("more")}>
              <Plus aria-hidden /> Mais opções
            </button>
            <button type="button" className="key" onClick={onRestart}>
              <RotateCcw aria-hidden /> Começar de novo
            </button>
          </div>
        </Ask>
      );

    default:
      return (
        <NumberStep
          key="salary"
          place={placeOf("salary")}
          title="Salário bruto mensal"
          help="O valor antes dos descontos. No holerite, é o salário base."
          prefix="R$"
          value={input.monthlyGrossSalary}
          isBlank={!isOwn}
          onChange={(value) => onChange({ monthlyGrossSalary: value })}
          answer={net}
          nextLabel={nextKey("salary")}
          onNext={() => complete("salary")}
          isRequired
        />
      );
  }
}
