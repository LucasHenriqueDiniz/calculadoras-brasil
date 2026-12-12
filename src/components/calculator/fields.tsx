import { useId, useState, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  readNumber,
  textInProgress,
  useDecimalField,
  type TypedNumber,
} from "@/lib/useDecimalField";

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
  suffix?: ReactNode;
  prefix?: ReactNode;
  decimals?: number;
  placeholder?: string;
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
    <div className="space-y-1.5">
      <Label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      {children}
      {hint ? <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

const FIELD_CLASS =
  "h-11 bg-background transition-shadow focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:border-ring";

export function NumberInput({
  label,
  hint,
  id,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  suffix,
  placeholder,
}: NumberFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  const [typed, setTyped] = useState<TypedNumber | null>(null);
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <div className="relative">
        <Input
          id={inputId}
          type="number"
          inputMode="decimal"
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          value={textInProgress(typed, value) ?? (Number.isFinite(value) ? value : 0)}
          onChange={(e) => {
            // Text the browser cannot read yet, such as "9." where the separator is a comma, has an
            // empty value. Keep the last number, and write nothing over what is being typed.
            if (e.target.validity.badInput) {
              setTyped({ text: "", value });
              return;
            }
            const next = readNumber(e.target.value, min, max);
            setTyped(next);
            onChange(next.value);
          }}
          onBlur={() => setTyped(null)}
          className={`${FIELD_CLASS} ${suffix ? "pr-14" : ""}`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs font-medium text-muted-foreground">
            {suffix}
          </span>
        ) : null}
      </div>
    </FieldWrap>
  );
}

export function CurrencyInput({
  label,
  hint,
  id,
  value,
  onChange,
  min = 0,
  placeholder,
}: NumberFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  const field = useDecimalField(value, onChange, min);
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm font-medium text-muted-foreground">
          R$
        </span>
        <Input
          id={inputId}
          type="text"
          inputMode="decimal"
          placeholder={placeholder}
          {...field}
          className={`${FIELD_CLASS} pl-9`}
        />
      </div>
    </FieldWrap>
  );
}

export function PercentageInput(props: NumberFieldProps) {
  return <NumberInput {...props} min={props.min ?? 0} max={props.max ?? 100} suffix="%" />;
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
        className="flex h-11 w-full cursor-pointer rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-shadow focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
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

interface CheckboxFieldProps extends BaseProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function CheckboxField({ label, hint, id, checked, onChange }: CheckboxFieldProps) {
  const reactId = useId();
  const inputId = id ?? reactId;
  return (
    <FieldWrap htmlFor={inputId} label={label} hint={hint}>
      <Input
        id={inputId}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4"
      />
    </FieldWrap>
  );
}
