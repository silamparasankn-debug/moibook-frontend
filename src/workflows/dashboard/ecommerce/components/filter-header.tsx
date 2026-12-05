import { SearchableSelect } from "@/common/components/searchable-select";
import { Button } from "@/common/ui/button";
import { DatePicker } from "@/common/ui/date-picker";
import { useMemo } from "react";

export type DashboardYearFilter = "all" | string;

const YEAR_START = 2000;
const YEAR_END = 2099;

type FilterOption = {
  value: string;
  label: string;
};

type FilterHeaderProps = {
  selectedYear: DashboardYearFilter;
  onYearChange: (year: DashboardYearFilter) => void;
  functionDate: string;
  onFunctionDateChange: (value: string) => void;
  eventOptions: FilterOption[];
  eventName: string;
  onEventNameChange: (value: string) => void;
  memberOptions: FilterOption[];
  memberName: string;
  onMemberNameChange: (value: string) => void;
};

export default function FilterHeader({
  selectedYear,
  onYearChange,
  functionDate,
  onFunctionDateChange,
  eventOptions,
  eventName,
  onEventNameChange,
  memberOptions,
  memberName,
  onMemberNameChange,
}: FilterHeaderProps) {
  const yearOptions = useMemo(() => {
    const options: FilterOption[] = [{ value: "all", label: "All years" }];
    for (let year = YEAR_START; year <= YEAR_END; year += 1) {
      options.push({ value: String(year), label: String(year) });
    }
    return options;
  }, []);

  return (
    <div className="mb-6 flex flex-col gap-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            My Transactions
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Filter given MOI by year, date, event, and member
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 sm:justify-end">
          <SearchableSelect
            options={yearOptions}
            value={selectedYear || "all"}
            onChange={(value) => onYearChange(value || "all")}
            placeholder="Search year..."
            emptyText="No years found."
            className="w-40"
            allowClear
          />

          <div className="flex items-center gap-2">
            <DatePicker
              value={functionDate}
              onChange={onFunctionDateChange}
              placeholder="Function date"
              className="h-9 w-44"
            />
            {functionDate ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 px-2 text-gray-500"
                onClick={() => onFunctionDateChange("")}
              >
                Clear
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <SearchableSelect
          options={eventOptions}
          value={eventName}
          onChange={onEventNameChange}
          placeholder="Filter by event"
          emptyText="No events found."
          allowClear
        />
        <SearchableSelect
          options={memberOptions}
          value={memberName}
          onChange={onMemberNameChange}
          placeholder="Filter by name"
          emptyText="No members found."
          allowClear
        />
      </div>
    </div>
  );
}
