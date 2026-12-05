import { Button } from "@/common/ui/button";
import { CardTitle } from "@/common/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/common/ui/dropdown";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/common/ui/input-group";
import { HorizontalSlideIcon, SearchIcon } from "@/icons";
import type { ReactNode } from "react";
import type { BasicTableFilterOption } from "./types";

export interface CardHeaderProps {
  title: string;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  filterValue: string;
  onFilterChange: (value: string) => void;
  filterOptions?: BasicTableFilterOption[];
  actions?: ReactNode;
}

export default function CardHeader({
  title,
  searchQuery,
  onSearchChange,
  filterValue,
  onFilterChange,
  filterOptions = [],
  actions,
}: CardHeaderProps) {
  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
      <div>
        <CardTitle className="text-lg font-semibold text-gray-800 dark:text-white/90">
          {title}
        </CardTitle>
      </div>

      <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
        {actions}

        <div className="min-w-0 flex-1 sm:w-64 sm:flex-initial md:w-72">
          <InputGroup className="h-10 rounded-[10px] border-gray-300 dark:border-gray-700">
            <InputGroupAddon className="ps-3.5 pe-0">
              <SearchIcon className="size-5 text-gray-700 dark:text-gray-300" />
            </InputGroupAddon>
            <InputGroupInput
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="text-sm placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
          </InputGroup>
        </div>

        {filterOptions.length > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-10 shrink-0 gap-2 rounded-[10px] border-gray-300 px-4 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-white/5"
                >
                  <HorizontalSlideIcon className="size-5" />
                  Filter
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="min-w-40">
              {filterOptions.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onClick={() => onFilterChange(option.value)}
                  className={
                    filterValue === option.value
                      ? "font-semibold text-brand-500 dark:text-brand-400"
                      : ""
                  }
                >
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </div>
  );
}
