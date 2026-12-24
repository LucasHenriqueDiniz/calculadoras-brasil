import { useId, useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

interface SearchableSelectFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** The search matches the label, the description and the keywords; the keywords are not shown. */
  options: { value: string; label: string; description?: string; keywords?: string[] }[];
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
  const [open, setOpen] = useState(false);
  const selected = useMemo(
    () => options.find((option) => option.value === value),
    [options, value],
  );

  return (
    <div className="field">
      <Label htmlFor={id}>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className="field-trigger"
          >
            <span className={selected ? "truncate" : "truncate text-muted-foreground"}>
              {selected?.label ?? placeholder}
            </span>
            <ChevronsUpDown className="size-5 shrink-0" aria-hidden />
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
          <Command>
            <CommandInput placeholder={searchPlaceholder} />
            <CommandList>
              <CommandEmpty className="px-3 py-6 text-center">{error ?? emptyText}</CommandEmpty>
              <CommandGroup>
                {options.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={`${option.label} ${option.description ?? ""}`}
                    keywords={option.keywords}
                    onSelect={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                  >
                    <Check className={value === option.value ? undefined : "opacity-0"} />
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                    {option.description ? (
                      <span className="ml-auto text-[0.93rem] text-muted-foreground">
                        {option.description}
                      </span>
                    ) : null}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error ? (
        <p className="field-hint text-destructive" role="status">
          {error}
        </p>
      ) : null}
      {hint ? <p className="field-hint">{hint}</p> : null}
    </div>
  );
}
