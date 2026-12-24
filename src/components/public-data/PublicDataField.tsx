import { DecimalInput } from "@/components/calculator/fields";
import { Label } from "@/components/ui/label";
import { DataFreshnessNotice } from "./DataFreshnessNotice";
import { SourceBadge } from "./SourceBadge";

interface PublicDataFieldProps {
  label: string;
  value: number;
  sourceName?: string;
  sourceLastUpdated?: string | null;
  sourceUrl?: string;
  sourcePeriod?: string;
  isLoading?: boolean;
  isStale?: boolean;
  error?: string | null;
  isManual?: boolean;
  helperText?: string;
  /** Before and after the number, inside the field. */
  prefix?: string;
  suffix?: string;
  onManualChange: (value: number) => void;
}

export function PublicDataField({
  label,
  value,
  sourceName,
  sourceLastUpdated,
  sourceUrl,
  sourcePeriod,
  isLoading = false,
  isStale = false,
  error,
  isManual = false,
  helperText,
  prefix,
  suffix,
  onManualChange,
}: PublicDataFieldProps) {
  const id = `public-data-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const state = error ? "unavailable" : isManual ? "manual" : isStale ? "stale" : "fresh";

  return (
    <div className="field">
      <Label htmlFor={id}>{label}</Label>
      <DecimalInput
        id={id}
        label={label}
        value={value}
        onChange={onManualChange}
        prefix={prefix}
        suffix={suffix}
        isLoading={isLoading}
        describedBy={`${id}-help`}
      >
        {isLoading ? <span className="sr-only">Carregando dados públicos…</span> : null}
      </DecimalInput>
      <div id={`${id}-help`} className="mt-2 grid gap-1.5">
        {helperText ? <p className="field-hint !mt-0">{helperText}</p> : null}
        <DataFreshnessNotice state={state} />
        {error ? (
          <p className="field-hint !mt-0 text-destructive" role="status">
            {error}
          </p>
        ) : null}
        {sourceName ? (
          <SourceBadge
            sourceName={sourceName}
            sourceLastUpdated={sourceLastUpdated}
            sourceUrl={sourceUrl}
            sourcePeriod={sourcePeriod}
          />
        ) : null}
      </div>
    </div>
  );
}
