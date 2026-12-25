import { useRef, type RefObject } from "react";
import { Check } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import type { SelectOption } from "./SearchableSelectField";

interface SearchableSelectListProps {
  id: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  searchPlaceholder: string;
  emptyText: string;
}

/**
 * The list of a SearchableSelectField. In a file of its own because the search and the popover weigh
 * more than the rest of the page, and few visitors open them: the field loads it when it is needed.
 */
export function SearchableSelectList({
  id,
  isOpen,
  onOpenChange,
  triggerRef,
  value,
  onChange,
  options,
  searchPlaceholder,
  emptyText,
}: SearchableSelectListProps) {
  // A press on something else closes the list, and the focus stays on what was pressed.
  const isLeftRef = useRef(false);

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <PopoverAnchor virtualRef={triggerRef as RefObject<HTMLButtonElement>} />
      <PopoverContent
        id={id}
        className="w-(--radix-popover-trigger-width)"
        align="start"
        onOpenAutoFocus={() => {
          isLeftRef.current = false;
        }}
        onInteractOutside={(event) => {
          // The field's own button closes the list by itself.
          if (triggerRef.current?.contains(event.target as Node)) event.preventDefault();
          else isLeftRef.current = true;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (!isLeftRef.current) triggerRef.current?.focus();
        }}
      >
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty className="px-3 py-6 text-center">{emptyText}</CommandEmpty>
            <CommandGroup>
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={`${option.label} ${option.description ?? ""}`}
                  keywords={option.keywords}
                  onSelect={() => {
                    onChange(option.value);
                    onOpenChange(false);
                  }}
                >
                  <Check className={value === option.value ? undefined : "opacity-0"} />
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  {option.description ? (
                    <span className="ml-auto text-base text-muted-foreground">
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
  );
}
