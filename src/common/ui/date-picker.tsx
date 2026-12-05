import { Button } from "@/common/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/common/ui/popover";
import { cn } from "@/common/utils";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "@/icons";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { useMemo, useState } from "react";

type DatePickerProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  required?: boolean;
  id?: string;
};

function toIsoDate(date: Date) {
  return format(date, "yyyy-MM-dd");
}

function parseValue(value?: string) {
  if (!value) return undefined;
  try {
    return parseISO(value);
  } catch {
    return undefined;
  }
}

export function DatePicker({
  value,
  onChange,
  placeholder = "dd-mm-yyyy",
  className,
  disabled,
  id,
}: DatePickerProps) {
  const selected = parseValue(value);
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(selected ?? new Date());

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(viewMonth), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(viewMonth), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [viewMonth]);

  const label = selected ? format(selected, "dd-MM-yyyy") : placeholder;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        if (disabled) return;
        setOpen(next);
        if (next) setViewMonth(selected ?? new Date());
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "h-11 w-full justify-between rounded-lg border-gray-200 bg-transparent px-3 font-normal text-gray-800 dark:border-gray-800 dark:text-white/90",
              !selected && "text-gray-400 dark:text-gray-500",
              className,
            )}
          >
            <span>{label}</span>
            <CalendarIcon className="size-5 text-gray-400" />
          </Button>
        }
      />
      <PopoverContent align="start" className="w-72 p-3">
        <div className="mb-3 flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setViewMonth((prev) => subMonths(prev, 1))}
            aria-label="Previous month"
          >
            <ChevronLeftIcon className="size-4" />
          </Button>
          <p className="text-sm font-semibold text-gray-800 dark:text-white/90">
            {format(viewMonth, "MMMM yyyy")}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => setViewMonth((prev) => addMonths(prev, 1))}
            aria-label="Next month"
          >
            <ChevronRightIcon className="size-4" />
          </Button>
        </div>

        <div className="mb-1 grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-gray-400">
          {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const inMonth = isSameMonth(day, viewMonth);
            const isSelected = selected ? isSameDay(day, selected) : false;

            return (
              <button
                key={day.toISOString()}
                type="button"
                className={cn(
                  "flex size-9 items-center justify-center rounded-lg text-sm transition-colors",
                  inMonth
                    ? "text-gray-800 dark:text-white/90"
                    : "text-gray-300 dark:text-gray-600",
                  isSelected
                    ? "bg-brand-500 text-white hover:bg-brand-600"
                    : "hover:bg-gray-100 dark:hover:bg-white/10",
                )}
                onClick={() => {
                  onChange?.(toIsoDate(day));
                  setOpen(false);
                }}
              >
                {format(day, "d")}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}
