import { useId, type KeyboardEvent, type ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useKeypadField } from "./keypad/context";
import { printDecimal, useDecimalField } from "@/lib/useDecimalField";

interface BaseProps {
  label: string;
  hint?: string;
  id?: string;
}

interface NumberFieldProps extends BaseProps {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  step?: number;
  suffix?: string;
  placeholder?: string;
  /** What the machine's display calls the field, when its label only makes sense beside others. */
  displayLabel?: string;
}

function FieldWrap({
  htmlFor,
  label,
  hint,
  children,
}: {
  htmlFor: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="field">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}

interface DecimalInputProps extends Omit<NumberFieldProps, "hint" | "id"> {
  id: string;
  prefix?: string;
  isLoading?: boolean;
  describedBy?: string;
  /** Buttons to go one step down and up, for a small count such as dependants. */
  hasStepper?: boolean;
  children?: ReactNode;
}

/** The box of every numeric field: the number, its unit, and the keypad of the page behind it. */
export function DecimalInput({
  id,
  label,
  value,
  onChange,
  min = 0,
  max,
  step,
  prefix,
  suffix,
  placeholder,
  isLoading = false,
  describedBy,
  hasStepper = false,
  displayLabel = label,
  children,
}: DecimalInputProps) {
  const field = useDecimalField(value, onChange, { min, max });
  const keypad = useKeypadField({
    id,
    label: displayLabel,
    prefix,
    suffix,
    text: field.text,
    isWritten: field.isWritten,
    isDisabled: isLoading,
    enter: field.enter,
    leave: field.leave,
  });

  function move(direction: 1 | -1) {
    // Six decimals: enough for any step here, and it drops the tail 9.7 + 0.1 leaves in binary.
    field.enter(printDecimal(Number(Math.max(0, value + direction * (step ?? 1)).toFixed(6))));
    field.leave();
  }
  function onKeyDown(event: KeyboardEvent) {
    if (step === undefined || (event.key !== "ArrowUp" && event.key !== "ArrowDown")) return;
    event.preventDefault();
    move(event.key === "ArrowUp" ? 1 : -1);
  }

  return (
    <div className="field-box" data-loading={isLoading || undefined}>
      {prefix ? (
        <span className="field-unit" aria-hidden>
          {prefix}
        </span>
      ) : null}
      <input
        id={id}
        type="text"
        autoComplete="off"
        placeholder={placeholder}
        disabled={isLoading}
        aria-describedby={describedBy}
        aria-busy={isLoading || undefined}
        {...keypad}
        value={field.input.value}
        onChange={field.input.onChange}
        onKeyDown={onKeyDown}
        onFocus={(event) => {
          field.input.onFocus();
          keypad.onFocus(event);
        }}
        onBlur={field.input.onBlur}
      />
      {suffix ? (
        <span className="field-unit" aria-hidden>
          {suffix}
        </span>
      ) : null}
      {hasStepper ? (
        <span className="field-stepper">
          <button
            type="button"
            className="key"
            aria-label={`Diminuir: ${label}`}
            disabled={value <= min}
            onClick={() => move(-1)}
          >
            <Minus aria-hidden />
          </button>
          <button
            type="button"
            className="key"
            aria-label={`Aumentar: ${label}`}
            disabled={max !== undefined && value >= max}
            onClick={() => move(1)}
          >
            <Plus aria-hidden />
          </button>
        </span>
      ) : null}
      {children}
    </div>
  );
}

export function NumberInput({
  label,
  hint,
  id,
  step = 1,
  hasStepper,
  ...input
}: NumberFieldProps & Pick<DecimalInputProps, "hasStepper">) {
  const reactId = useId();
  const inputId = id ?? reactId;
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <DecimalInput {...input} id={inputId} label={label} step={step} hasStepper={hasStepper} />
    </FieldWrap>
  );
}

export function CurrencyInput({ label, hint, id, ...input }: NumberFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <DecimalInput {...input} id={inputId} label={label} prefix="R$" />
    </FieldWrap>
  );
}

export function PercentageInput(props: NumberFieldProps) {
  return <NumberInput {...props} min={props.min ?? 0} max={props.max ?? 100} suffix="%" />;
}

interface TextFieldProps extends BaseProps {
  value: string;
  onChange: (value: string) => void;
}

export function TextField({ label, hint, id, value, onChange }: TextFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <Input id={inputId} value={value} onChange={(event) => onChange(event.target.value)} />
    </FieldWrap>
  );
}

interface SelectFieldProps extends BaseProps {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}

export function SelectField({ label, hint, id, value, onChange, options }: SelectFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <select
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="field-select"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </FieldWrap>
  );
}

interface CheckboxFieldProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function CheckboxField({ label, checked, onChange }: CheckboxFieldProps) {
  return (
    <label className="field-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}
