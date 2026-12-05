import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/common/ui/combobox";
import { Button } from "@/common/ui/button";
import { cn } from "@/common/utils";
import { useMemo } from "react";

export type SearchableSelectOption = {
  value: string;
  label: string;
};

export type SearchableSelectEmptyAction = {
  label: string;
  onClick: () => void;
};

type SearchableSelectProps = {
  options: SearchableSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyText?: string;
  emptyAction?: SearchableSelectEmptyAction;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  allowClear?: boolean;
  name?: string;
};

export function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = "Select...",
  emptyText = "No results found.",
  emptyAction,
  required = false,
  disabled = false,
  className,
  allowClear = false,
  name,
}: SearchableSelectProps) {
  const selected = useMemo(
    () => options.find((option) => option.value === value) ?? null,
    [options, value],
  );

  return (
    <div className={cn("w-full", className)}>
      {name || required ? (
        <input
          type="hidden"
          name={name}
          value={value}
          required={required}
          readOnly
        />
      ) : null}

      <Combobox
        items={options}
        value={selected}
        onValueChange={(next) => onChange(next?.value ?? "")}
        isItemEqualToValue={(a, b) => a.value === b.value}
        disabled={disabled}
      >
        <ComboboxInput
          placeholder={placeholder}
          showTrigger
          showClear={allowClear}
          disabled={disabled}
          className="dark:border-gray-700 dark:bg-gray-900"
        />
        <ComboboxContent>
          <ComboboxEmpty className="flex-col items-center gap-3 px-2 text-gray-600 dark:text-gray-200">
            <span>{emptyText}</span>
            {emptyAction ? (
              <Button
                type="button"
                size="sm"
                className="h-9 rounded-[10px]"
                onClick={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  emptyAction.onClick();
                }}
                onMouseDown={(event) => {
                  // Keep combobox from stealing the click before navigation.
                  event.preventDefault();
                }}
              >
                {emptyAction.label}
              </Button>
            ) : null}
          </ComboboxEmpty>
          <ComboboxList>
            {(item: SearchableSelectOption) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
