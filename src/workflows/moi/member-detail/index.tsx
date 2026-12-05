import BasicTable2, {
  type BasicTableColumn,
} from "@/common/components/basic-table-2";
import { PageBreadcrumb } from "@/common/components/page-breadcrumb";
import { PageMeta } from "@/common/components/page-meta";
import { Badge } from "@/common/ui/badge";
import { Button } from "@/common/ui/button";
import { toast } from "@/common/ui/toast";
import { ApiError } from "@/common/lib/api";
import { ArrowDownIcon, ArrowUpIcon, DollarIcon } from "@/icons";
import {
  filterMemberTransactions,
  type MemberFilterMember,
  type MemberFilterTotals,
  type MoiTransaction,
} from "@/services/transactions";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

function formatAmount(value: number | string) {
  return `₹${Number(value || 0).toLocaleString("en-IN")}`;
}

const toneStyles = {
  blue: {
    icon: "bg-brand-50 text-brand-500 dark:bg-brand-500/15 dark:text-brand-400",
    value: "text-brand-500 dark:text-brand-400",
  },
  green: {
    icon: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
    value: "text-green-600 dark:text-green-400",
  },
  warning: {
    icon: "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-orange-400",
    value: "text-amber-600 dark:text-orange-400",
  },
  danger: {
    icon: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
    value: "text-red-600 dark:text-red-400",
  },
} as const;

function SummaryCard({
  title,
  value,
  icon,
  tone,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  tone: keyof typeof toneStyles;
}) {
  const styles = toneStyles[tone];

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6 dark:border-gray-800 dark:bg-white/3">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl [&>svg]:size-6 ${styles.icon}`}
      >
        {icon}
      </div>
      <div className="mt-5">
        <span className="text-sm text-gray-500 dark:text-gray-400">{title}</span>
        <h4 className={`mt-2 text-title-sm font-bold ${styles.value}`}>
          {value}
        </h4>
      </div>
    </div>
  );
}

export default function MemberDetailPage() {
  const { slug = "" } = useParams<{ slug: string }>();
  const [transactions, setTransactions] = useState<MoiTransaction[]>([]);
  const [member, setMember] = useState<MemberFilterMember | null>(null);
  const [totals, setTotals] = useState<MemberFilterTotals>({
    total_received: 0,
    total_given: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMember = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const result = await filterMemberTransactions({ slug });
      setTransactions(result.data);
      setTotals(result.totalAmount);
      setMember(result.member);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load member data";
      setError(message);
      setTransactions([]);
      setMember(null);
      toast.error("Failed to load member", message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadMember();
  }, [loadMember]);

  const displayName = member?.name || slug;
  const net =
    Number(totals.total_received || 0) - Number(totals.total_given || 0);
  const netTitle =
    net < 0 ? `From ${displayName}` : net > 0 ? `To ${displayName}` : displayName;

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
        getSearchText: (row) => `TX${row.id} ${row.function}`,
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
        cell: (row) => {
          const isReceived = row.transaction_type === "RECEIVED";
          return (
            <span
              className={
                isReceived
                  ? "text-sm font-medium text-green-600 dark:text-green-400"
                  : "text-sm font-medium text-red-600 dark:text-red-400"
              }
            >
              {formatAmount(row.amount)}
            </span>
          );
        },
        getSearchText: (row) => String(row.amount),
      },
      {
        id: "function_date",
        header: "Date",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {row.function_date || "—"}
          </span>
        ),
      },
      {
        id: "place",
        header: "Place",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {row.place || "—"}
          </span>
        ),
        getSearchText: (row) => row.place ?? "",
      },
      {
        id: "transaction_type",
        header: "Status",
        cell: (row) => (
          <Badge
            variant="light"
            size="sm"
            color={row.transaction_type === "RECEIVED" ? "success" : "error"}
          >
            {row.transaction_type === "RECEIVED" ? "Received" : "Given"}
          </Badge>
        ),
        getSearchText: (row) => row.transaction_type,
        getFilterValue: (row) => row.transaction_type,
      },
    ],
    [],
  );

  return (
    <div>
      <PageMeta
        title={`${displayName} | MOI Member`}
        description={`MOI transactions for ${displayName}`}
      />
      <PageBreadcrumb pageTitle={displayName} />

      <div className="mb-4">
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link to="/members" />}
        >
          Back to Members
        </Button>
      </div>

      <div className="space-y-6">
        {error ? (
          <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-6">
          <SummaryCard
            title="Total Given"
            value={formatAmount(totals.total_given)}
            icon={<ArrowUpIcon />}
            tone="danger"
          />
          <SummaryCard
            title="Total Received"
            value={formatAmount(totals.total_received)}
            icon={<ArrowDownIcon />}
            tone="green"
          />
          <SummaryCard
            title={netTitle}
            value={formatAmount(Math.abs(net))}
            icon={<DollarIcon />}
            tone={net < 0 ? "warning" : "danger"}
          />
        </div>

        {member ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white/90">
              Member details
            </h3>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Name</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {member.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Phone</p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {member.phonenumber || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Related To
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {member.relationship_name || "—"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Relation
                </p>
                <p className="text-sm font-medium text-gray-800 dark:text-white/90">
                  {member.relation || "—"}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <BasicTable2
          title={`${displayName} Transactions`}
          data={transactions}
          columns={columns}
          getRowId={(row) => String(row.id)}
          loading={loading}
          emptyTitle="No transactions found"
          emptyDescription="This member has no MOI transactions yet."
          filterColumnId="transaction_type"
          filterOptions={[
            { value: "all", label: "All" },
            { value: "RECEIVED", label: "Received" },
            { value: "GIVEN", label: "Given" },
          ]}
        />
      </div>
    </div>
  );
}

