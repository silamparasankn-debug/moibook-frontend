import { Button } from "@/common/ui/button";
import { Card } from "@/common/ui/card";
import { Checkbox } from "@/common/ui/checkbox";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/common/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from "@/common/ui/table";
import { PencilIcon, TrashBinIcon } from "@/icons";
import { cn } from "@/common/utils";
import { useEffect, useMemo, useState } from "react";
import CardHeader from "./card-header";
import EmptyState from "./empty-state";
import TablePagination, {
  type TablePageSize,
} from "./table-pagination";
import type { BasicTable2Props } from "./types";

export { AvatarCell, getAvatarClassName, getInitials } from "./avatar-cell";
export type {
  BasicTable2Props,
  BasicTableColumn,
  BasicTableFilterOption,
} from "./types";

export default function BasicTable2<T>({
  title,
  data,
  columns,
  getRowId,
  filterOptions,
  filterColumnId,
  filterValue: controlledFilterValue,
  onFilterChange,
  clientFilter = true,
  onEdit,
  onDelete,
  deleteTitle = "Delete this item?",
  deleteDescription = "This action cannot be undone. The record will be permanently removed.",
  emptyTitle,
  emptyDescription,
  headerActions,
  loading = false,
  className,
  defaultPageSize = 5,
}: BasicTable2Props<T>) {
  const [searchQuery, setSearchQuery] = useState("");
  const [uncontrolledFilterValue, setUncontrolledFilterValue] = useState("all");
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<TablePageSize>(defaultPageSize);

  const isFilterControlled = controlledFilterValue !== undefined;
  const filterValue = isFilterControlled
    ? controlledFilterValue
    : uncontrolledFilterValue;

  const handleFilterChange = (value: string) => {
    if (!isFilterControlled) {
      setUncontrolledFilterValue(value);
    }
    onFilterChange?.(value);
  };

  const filterColumn = useMemo(
    () => columns.find((column) => column.id === filterColumnId),
    [columns, filterColumnId],
  );

  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return data.filter((row) => {
      if (
        clientFilter &&
        filterValue !== "all" &&
        filterColumn?.getFilterValue
      ) {
        if (filterColumn.getFilterValue(row) !== filterValue) {
          return false;
        }
      }

      if (!query) return true;

      return columns.some((column) => {
        const text = column.getSearchText?.(row);
        return text?.toLowerCase().includes(query);
      });
    });
  }, [
    clientFilter,
    columns,
    data,
    filterColumn,
    filterValue,
    searchQuery,
  ]);

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [searchQuery, filterValue, pageSize, data]);

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const pagedRows = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, page, pageSize]);

  const allSelected =
    pagedRows.length > 0 &&
    pagedRows.every((row) => selectedIds[getRowId(row)]);

  const showActions = Boolean(onEdit || onDelete);

  const toggleAll = () => {
    if (allSelected) {
      setSelectedIds((prev) => {
        const next = { ...prev };
        pagedRows.forEach((row) => {
          delete next[getRowId(row)];
        });
        return next;
      });
      return;
    }

    setSelectedIds((prev) => {
      const next = { ...prev };
      pagedRows.forEach((row) => {
        next[getRowId(row)] = true;
      });
      return next;
    });
  };

  const handlePageSizeChange = (nextSize: TablePageSize) => {
    setPageSize(nextSize);
    setPage(1);
  };

  const toggleRow = (id: string) => {
    setSelectedIds((prev) => {
      const next = { ...prev };
      if (next[id]) {
        delete next[id];
      } else {
        next[id] = true;
      }
      return next;
    });
  };

  const confirmDelete = async () => {
    if (!pendingDeleteId || !onDelete) return;
    setDeleting(true);
    try {
      await onDelete(pendingDeleteId);
      setSelectedIds((prev) => {
        const next = { ...prev };
        delete next[pendingDeleteId];
        return next;
      });
      setPendingDeleteId(null);
    } finally {
      setDeleting(false);
    }
  };

  const totalColumns = columns.length + 1 + (showActions ? 1 : 0);

  return (
    <>
      <Card
        className={cn(
          "w-full max-w-full min-w-0 gap-0 overflow-hidden rounded-2xl border border-gray-200 bg-white p-0 sm:p-0 dark:border-gray-800 dark:bg-white/3",
          className,
        )}
      >
        <CardHeader
          title={title}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filterValue={filterValue}
          onFilterChange={handleFilterChange}
          filterOptions={filterOptions}
          actions={headerActions}
        />

        <div className="max-w-full overflow-x-auto">
          <div className="min-w-175 2xl:min-w-202">
            <Table>
              <TableHeader className="border-y border-gray-100 bg-gray-50 dark:border-gray-800 dark:bg-gray-900">
                <TableRow>
                  {columns.map((column, index) => (
                    <TableCell
                      key={column.id}
                      isHeader
                      className={cn(
                        "px-6 py-3 text-xs font-medium text-gray-500 dark:text-gray-400",
                        column.align === "center"
                          ? "text-center"
                          : "text-start",
                      )}
                    >
                      {index === 0 ? (
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={allSelected}
                            onCheckedChange={toggleAll}
                            aria-label="Select all rows"
                          />
                          <span>{column.header}</span>
                        </div>
                      ) : (
                        column.header
                      )}
                    </TableCell>
                  ))}

                  {showActions ? (
                    <TableCell
                      isHeader
                      className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400"
                    >
                      Action
                    </TableCell>
                  ) : null}
                </TableRow>
              </TableHeader>

              <TableBody className="min-h-96 divide-y divide-gray-100 dark:divide-gray-800">
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={totalColumns}
                      className="px-6 py-12 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : filteredRows.length > 0 ? (
                  pagedRows.map((row, rowIndex) => {
                    const id = getRowId(row);
                    const isSelected = Boolean(selectedIds[id]);
                    const serialIndex = (page - 1) * pageSize + rowIndex;

                    return (
                      <TableRow key={id}>
                        {columns.map((column, index) => (
                          <TableCell
                            key={column.id}
                            className={cn(
                              "px-6 py-4",
                              column.align === "center"
                                ? "text-center"
                                : "text-start",
                            )}
                          >
                            {index === 0 ? (
                              <div className="flex items-center gap-3">
                                <Checkbox
                                  checked={isSelected}
                                  onCheckedChange={() => toggleRow(id)}
                                  aria-label={`Select row ${id}`}
                                />
                                <div className="min-w-0">
                                  {column.cell(row, serialIndex)}
                                </div>
                              </div>
                            ) : (
                              column.cell(row, serialIndex)
                            )}
                          </TableCell>
                        ))}

                        {showActions ? (
                          <TableCell className="px-6 py-4 text-center">
                            <div className="inline-flex items-center gap-1">
                              {onEdit ? (
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="text-gray-500 hover:text-brand-500 dark:text-gray-400 dark:hover:text-brand-400"
                                  onClick={() => onEdit(id)}
                                  aria-label={`Edit row ${id}`}
                                >
                                  <PencilIcon className="size-5" />
                                </Button>
                              ) : null}
                              {onDelete ? (
                                <Button
                                  variant="ghost"
                                  size="icon-xs"
                                  className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-500"
                                  onClick={() => setPendingDeleteId(id)}
                                  aria-label={`Delete row ${id}`}
                                >
                                  <TrashBinIcon className="size-5" />
                                </Button>
                              ) : null}
                            </div>
                          </TableCell>
                        ) : null}
                      </TableRow>
                    );
                  })
                ) : (
                  <EmptyState
                    colSpan={totalColumns}
                    title={emptyTitle}
                    description={emptyDescription}
                  />
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {!loading && filteredRows.length > 0 ? (
          <TablePagination
            page={page}
            pageCount={pageCount}
            pageSize={pageSize}
            totalItems={filteredRows.length}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        ) : null}
      </Card>

      <AlertDialog
        open={pendingDeleteId !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setPendingDeleteId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <TrashBinIcon className="size-6" aria-hidden />
            </AlertDialogMedia>
            <AlertDialogTitle>{deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{deleteDescription}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={deleting}
              onClick={() => void confirmDelete()}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
