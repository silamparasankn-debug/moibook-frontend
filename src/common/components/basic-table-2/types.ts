import type { ReactNode } from "react";

export type BasicTableFilterOption = {
  value: string;
  label: string;
};

export type BasicTableColumn<T> = {
  id: string;
  header: string;
  align?: "start" | "center";
  cell: (row: T, index: number) => ReactNode;
  /** Used by global search */
  getSearchText?: (row: T) => string;
  /** Used by the Filter dropdown when this column is the filter target */
  getFilterValue?: (row: T) => string;
};

export type BasicTable2Props<T> = {
  title: string;
  data: T[];
  columns: BasicTableColumn<T>[];
  getRowId: (row: T) => string;
  filterOptions?: BasicTableFilterOption[];
  filterColumnId?: string;
  /** Controlled filter value (for server-side filtering). */
  filterValue?: string;
  /** Called when the Filter dropdown changes. */
  onFilterChange?: (value: string) => void;
  /**
   * When false, Filter dropdown does not filter rows in the browser.
   * Use with onFilterChange + an API call instead.
   * @default true
   */
  clientFilter?: boolean;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void | Promise<void>;
  deleteTitle?: string;
  deleteDescription?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  headerActions?: ReactNode;
  loading?: boolean;
  className?: string;
  /** Default rows per page. Options: 5, 10, 20, 50. @default 10 */
  defaultPageSize?: 5 | 10 | 20 | 50;
};
