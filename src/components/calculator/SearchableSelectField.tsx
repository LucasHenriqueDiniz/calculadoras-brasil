import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { Label } from "@/components/ui/label";
import type { SearchableSelectList } from "./SearchableSelectList";

export interface SelectOption {
  value: string;
  label: string;
  description?: string;
  keywords?: string[];
}

interface SearchableSelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The search matches the label, the description and the keywords; the keywords are not shown. */
  options: SelectOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  hint?: string;
  /** Why there is nothing to choose from. Shown under the field and in place of `emptyText`. */
  error?: string | null;
  disabled?: boolean;
}

export function SearchableSelectField({
  label,
  value,
  onChange,
  options,
  placeholder = "Selecionar...",
  searchPlaceholder = "Buscar...",
  emptyText = "Nenhum item encontrado.",
  hint,
  error,
  disabled,
}: SearchableSelectFieldProps) {
  const id = useId();
  const listId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [List, setList] = useState<typeof SearchableSelectList | null>(null);
  // The list could not be fetched, as after a deploy that took its file away.
  const [isPlain, setIsPlain] = useState(false);
  const selected = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  function loadList() {
    import("./SearchableSelectList").then(
      (module) => setList(() => module.SearchableSelectList),
      () => setIsPlain(true),
    );
  }

  // Fetched once the field is on the screen, to be there when it is pressed.
  useEffect(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadList();
    });
    observer.observe(trigger);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="field">
      <Label htmlFor={id}>{label}</Label>
      {isPlain ? (
        <select
          id={id}
          className="field-select"
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : (
        <button
          ref={triggerRef}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen && List ? listId : undefined}
          disabled={disabled}
          className="field-trigger"
          onClick={() => {
            if (!List) loadList();
            setIsOpen(!isOpen);
          }}
        >
          <span className={selected ? "truncate" : "truncate text-muted-foreground"}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="size-5 shrink-0" aria-hidden />
        </button>
      )}
      {List ? (
        <List
          id={listId}
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          triggerRef={triggerRef}
          value={value}
          onChange={onChange}
          options={options}
          searchPlaceholder={searchPlaceholder}
          emptyText={error ?? emptyText}
        />
      ) : null}
      {error ? (
        <p className="field-hint text-destructive" role="status">
          {error}
        </p>
      ) : null}
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}
