import { Minus, Plus } from "lucide-react";
import { FormSection } from "@/components/calculator/CalculatorLayout";
import {
  CheckboxField,
  NumberInput,
  PercentageInput,
  SelectField,
} from "@/components/calculator/fields";
import {
  MIN_NIGHT_PREMIUM,
  isShiftSchedule,
  type ExtraPayInput,
  type HazardGrade,
  type WorkSchedule,
} from "@/lib/calculators/extra-pay";

export const EXTRA_PAY_SECTION_ID = "adicionais";

const SCHEDULES: { value: WorkSchedule; label: string }[] = [
  { value: "42h", label: "42 horas por semana" },
  { value: "40h", label: "40 horas por semana" },
  { value: "36h", label: "36 horas por semana" },
  { value: "30h", label: "30 horas por semana" },
  { value: "12x36", label: "Escala 12x36" },
];

/** For work done before the week of 42 hours. */
const OLD_SCHEDULES: typeof SCHEDULES = [
  { value: "44h", label: "44 horas, até 15/12/2026" },
  { value: "12x36-44h", label: "12x36, até 15/12/2026" },
];

const OLD_SCHEDULE_HINT =
  "Para o que você trabalhou até 15/12/2026, com a hora dividida por 220. Depois disso, é por 210.";

const SCHEDULE_HINTS: Partial<Record<WorkSchedule, string>> = {
  "44h": OLD_SCHEDULE_HINT,
  "12x36-44h": OLD_SCHEDULE_HINT,
  "42h": "O limite da lei caiu de 44 para 42 horas em 16/12/2026.",
};

const HAZARD_GRADES: { value: HazardGrade; label: string }[] = [
  { value: "none", label: "Não recebo" },
  { value: "minimum", label: "Grau mínimo, 10%" },
  { value: "medium", label: "Grau médio, 20%" },
  { value: "maximum", label: "Grau máximo, 40%" },
];

const SHIFT_TURNS = [
  { value: "day", label: "De dia" },
  { value: "night", label: "À noite, das 19h às 7h" },
];

/**
 * The key that opens and closes the section below. It takes one line of the form, and the fields it
 * opens do not exist until then: the keypad's "next" key would stop at them.
 */
export function ExtraPayKey({ isOpen, onToggle }: { isOpen: boolean; onToggle: () => void }) {
  const Icon = isOpen ? Minus : Plus;
  return (
    <button
      type="button"
      className="key key-mint justify-between text-left sm:col-span-2"
      aria-expanded={isOpen}
      aria-controls={isOpen ? EXTRA_PAY_SECTION_ID : undefined}
      onClick={onToggle}
    >
      {isOpen
        ? "Tirar os adicionais da conta"
        : "Somar hora extra, noturno, insalubridade ou 12x36"}
      <Icon aria-hidden />
    </button>
  );
}

interface ExtraPaySectionProps {
  /** The payment may be for work done before the week of 42 hours. */
  has44HourWeek: boolean;
  input: ExtraPayInput;
  onChange: (input: ExtraPayInput) => void;
}

export function ExtraPaySection({ has44HourWeek, input, onChange }: ExtraPaySectionProps) {
  const change = (changes: Partial<ExtraPayInput>) => onChange({ ...input, ...changes });
  const isShiftWork = isShiftSchedule(input.schedule);

  return (
    <FormSection
      id={EXTRA_PAY_SECTION_ID}
      title="Hora extra e adicionais"
      description="Preencha só o que você recebe. As horas são as do mês inteiro."
    >
      <SelectField
        label="Sua jornada"
        value={input.schedule}
        options={has44HourWeek ? [...SCHEDULES, ...OLD_SCHEDULES] : SCHEDULES}
        onChange={(value) => change({ schedule: value as WorkSchedule })}
        hint={SCHEDULE_HINTS[input.schedule]}
      />
      <SelectField
        label="Insalubridade"
        value={input.hazardGrade}
        options={HAZARD_GRADES}
        onChange={(value) => change({ hazardGrade: value as HazardGrade })}
        hint="A porcentagem é do salário mínimo, não do seu salário."
      />
      <NumberInput
        label="Horas extras a 50%"
        displayLabel="Horas extras a 50% no mês"
        suffix="h"
        max={200}
        value={input.overtimeHours}
        onChange={(value) => change({ overtimeHours: value })}
        hint="Em dia de trabalho. Conte só as horas a mais."
      />
      <NumberInput
        label="Horas em domingo ou feriado"
        displayLabel="Horas em domingo ou feriado"
        suffix="h"
        max={200}
        value={input.doubleHours}
        onChange={(value) => change({ doubleHours: value })}
        hint={
          isShiftWork
            ? "Só fora da sua escala. O feriado dentro dela já está no salário."
            : "Pagas em dobro. Não conte as que viraram folga."
        }
      />
      {isShiftWork ? (
        <>
          <NumberInput
            label="Plantões no mês"
            max={31}
            hasStepper
            value={input.shifts}
            onChange={(value) => change({ shifts: value })}
          />
          <SelectField
            label="Horário dos plantões"
            value={input.isNightShift ? "night" : "day"}
            options={SHIFT_TURNS}
            onChange={(value) => change({ isNightShift: value === "night" })}
          />
        </>
      ) : (
        <NumberInput
          label="Horas entre 22h e 5h"
          displayLabel="Horas entre 22h e 5h no mês"
          suffix="h"
          max={300}
          value={input.nightHours}
          onChange={(value) => change({ nightHours: value })}
          hint="Pelo relógio. Na conta, 7 horas da noite valem 8."
        />
      )}
      {!isShiftWork || input.isNightShift ? (
        <PercentageInput
          label="Adicional noturno"
          max={200}
          value={input.nightPremium}
          onChange={(value) => change({ nightPremium: value })}
          hint={`O mínimo é ${MIN_NIGHT_PREMIUM}%. Sua convenção pode pagar mais.`}
        />
      ) : null}
      <div className="sm:col-span-2">
        <CheckboxField
          label={
            isShiftWork
              ? "Faço hora extra com frequência: somar o reflexo no descanso semanal (DSR)"
              : "Isso acontece com frequência: somar o reflexo no descanso semanal (DSR)"
          }
          checked={input.isHabitual}
          onChange={(isHabitual) => change({ isHabitual })}
        />
      </div>
    </FormSection>
  );
}
