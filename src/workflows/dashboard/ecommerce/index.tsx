import BasicTable2, {
  AvatarCell,
  type BasicTableColumn,
} from "@/common/components/basic-table-2";
import { PageMeta } from "@/common/components/page-meta";
import { Badge } from "@/common/ui/badge";
import { Card } from "@/common/ui/card";
import { ApiError } from "@/common/lib/api";
import { memberPath } from "@/common/utils";
import { getEvents } from "@/services/events";
import { getMembers } from "@/services/members";
import {
  filterMyTransactions,
  type MoiTransaction,
} from "@/services/transactions";
import { useCallback, useEffect, useMemo, useState } from "react";
import FilterHeader, {
  type DashboardYearFilter,
} from "./components/filter-header";
import EcommerceMetrics from "./components/metrics";

export default function EcommercePage() {
  const [transactions, setTransactions] = useState<MoiTransaction[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedYear, setSelectedYear] = useState<DashboardYearFilter>("all");
  const [functionDate, setFunctionDate] = useState("");
  const [eventName, setEventName] = useState("");
  const [memberName, setMemberName] = useState("");

  const [eventOptions, setEventOptions] = useState<
    { value: string; label: string }[]
  >([]);
  const [memberOptions, setMemberOptions] = useState<
    { value: string; label: string }[]
  >([]);

  const loadLookups = useCallback(async () => {
    try {
      const [events, members] = await Promise.all([getEvents(), getMembers()]);
      setEventOptions(
        events.map((item) => ({
          value: item.event_name,
          label: item.event_name,
        })),
      );
      setMemberOptions(
        members.map((item) => ({
          value: item.name,
          label: item.name,
        })),
      );
    } catch {
      // Lookups are optional for viewing the table; filters can still be typed later.
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await filterMyTransactions({
        event_name: eventName || undefined,
        member_name: memberName || undefined,
        function_date: functionDate || undefined,
        year: selectedYear === "all" ? undefined : selectedYear,
      });
      setTransactions(result.data);
      setTotalAmount(result.totalAmount);
      setTotalMembers(result.totalMembers);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to load dashboard transactions";
      setError(message);
      setTransactions([]);
      setTotalAmount(0);
      setTotalMembers(0);
    } finally {
      setLoading(false);
    }
  }, [eventName, functionDate, memberName, selectedYear]);

  useEffect(() => {
    void loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    void loadTransactions();
  }, [loadTransactions]);

  const columns = useMemo<BasicTableColumn<MoiTransaction>[]>(
    () => [
      {
        id: "id",
        header: "Serial No.",
        cell: (_row, index) => (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-400">
            {index + 1}
          </span>
        ),
        getSearchText: (row) => `TX${row.id} ${row.member} ${row.function}`,
      },
      {
        id: "member",
        header: "Member",
        cell: (row) => (
          <AvatarCell
            title={row.member}
            subtitle={row.place || undefined}
            seed={row.member}
            to={memberPath(row.member)}
          />
        ),
        getSearchText: (row) => `${row.member} ${row.place ?? ""}`,
      },
      {
        id: "function",
        header: "Event",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {row.function}
          </span>
        ),
        getSearchText: (row) => row.function,
      },
      {
        id: "amount",
        header: "Amount",
        cell: (row) => (
          <span className="text-sm font-medium text-green-600 dark:text-green-400">
            ₹{Number(row.amount || 0).toLocaleString("en-IN")}
          </span>
        ),
        getSearchText: (row) => String(row.amount ?? ""),
      },
      {
        id: "function_date",
        header: "Date",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {row.function_date
              ? new Date(row.function_date).toLocaleDateString()
              : "—"}
          </span>
        ),
        getSearchText: (row) => row.function_date ?? "",
      },
      {
        id: "status",
        header: "Status",
        cell: (row) => (
          <Badge color="success">
            {row.transaction_type === "GIVEN" ? "Given" : row.transaction_type}
          </Badge>
        ),
        getSearchText: (row) => row.transaction_type,
      },
    ],
    [],
  );

  return (
    <>
      <PageMeta
        title="MOI Dashboard | TailAdmin"
        description="Filter and review your given MOI transactions"
      />

      <div className="grid grid-cols-12 gap-4 md:gap-6">
        <div className="col-span-12">
          <EcommerceMetrics
            totalAmount={totalAmount}
            totalMembers={totalMembers}
            loading={loading}
          />
        </div>

        <div className="col-span-12 space-y-4">
          <Card className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3">
            <FilterHeader
              selectedYear={selectedYear}
              onYearChange={setSelectedYear}
              functionDate={functionDate}
              onFunctionDateChange={setFunctionDate}
              eventOptions={eventOptions}
              eventName={eventName}
              onEventNameChange={setEventName}
              memberOptions={memberOptions}
              memberName={memberName}
              onMemberNameChange={setMemberName}
            />
          </Card>

          {error ? (
            <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
              {error}
            </div>
          ) : null}

          <BasicTable2
            title="Given Transactions"
            data={transactions}
            columns={columns}
            getRowId={(row) => String(row.id)}
            loading={loading}
            emptyTitle="No transactions found"
            emptyDescription="Try another year, date, event, or member filter."
            defaultPageSize={5}
          />
        </div>
      </div>
    </>
  );
}
