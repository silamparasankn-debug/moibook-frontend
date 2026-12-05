import BasicTable2, {
  AvatarCell,
  type BasicTableColumn,
} from "@/common/components/basic-table-2";
import { PageBreadcrumb } from "@/common/components/page-breadcrumb";
import { PageMeta } from "@/common/components/page-meta";
import { SearchableSelect } from "@/common/components/searchable-select";
import { Badge } from "@/common/ui/badge";
import { Button } from "@/common/ui/button";
import { DatePicker } from "@/common/ui/date-picker";
import { Field, FieldLabel } from "@/common/ui/field";
import { Input } from "@/common/ui/input";
import { toast } from "@/common/ui/toast";
import { ApiError } from "@/common/lib/api";
import { getEvents, type FunctionEvent } from "@/services/events";
import { getMembers, type Member } from "@/services/members";
import {
  createTransaction,
  deleteTransaction,
  filterTransactions,
  updateTransaction,
  type MoiTransaction,
  type TransactionPayload,
} from "@/services/transactions";
import { memberPath } from "@/common/utils";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";

const emptyForm: TransactionPayload = {
  member: "",
  function: "",
  transaction_type: "RECEIVED",
  amount: "",
  payment_method: "Cash",
  place: "",
  function_date: "",
};

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "RECEIVED", label: "Received" },
  { value: "GIVEN", label: "Given" },
] as const;

const TYPE_OPTIONS = [
  { value: "RECEIVED", label: "Received" },
  { value: "GIVEN", label: "Given" },
];

const PAYMENT_OPTIONS = [
  { value: "Cash", label: "Cash" },
  { value: "Gpay", label: "Gpay" },
  { value: "PhonePe", label: "PhonePe" },
  { value: "Paytm", label: "Paytm" },
];

export default function TransactionsPage() {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<MoiTransaction[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [events, setEvents] = useState<FunctionEvent[]>([]);
  const [form, setForm] = useState<TransactionPayload>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadTransactions = useCallback(async (filterValue: string) => {
    setLoading(true);
    setError(null);
    try {
      const result = await filterTransactions(
        filterValue === "all"
          ? {}
          : { transaction_type: filterValue },
      );
      setTransactions(result.data);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load transactions";
      setError(message);
      toast.error("Failed to load transactions", message);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadLookups = useCallback(async () => {
    try {
      const [memberData, eventData] = await Promise.all([
        getMembers(),
        getEvents(),
      ]);
      setMembers(memberData);
      setEvents(eventData);
      setForm((prev) => ({
        ...prev,
        function: prev.function || eventData[0]?.event_name || "",
      }));
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load form options";
      toast.error("Failed to load form options", message);
    }
  }, []);

  useEffect(() => {
    void loadLookups();
  }, [loadLookups]);

  useEffect(() => {
    void loadTransactions(statusFilter);
  }, [loadTransactions, statusFilter]);

  const handleFilterChange = (value: string) => {
    setStatusFilter(value);
  };

  const memberOptions = useMemo(
    () =>
      members.map((member) => ({
        value: member.name,
        label: member.name,
      })),
    [members],
  );

  const eventOptions = useMemo(
    () =>
      events.map((item) => ({
        value: item.event_name,
        label: item.event_name,
      })),
    [events],
  );

  const resetForm = () => {
    setForm({
      ...emptyForm,
      function: events[0]?.event_name || "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (id: string) => {
    const transaction = transactions.find((item) => String(item.id) === id);
    if (!transaction) return;
    setEditingId(transaction.id);
    setForm({
      member: transaction.member,
      function: transaction.function,
      transaction_type: transaction.transaction_type,
      amount: String(transaction.amount),
      payment_method: transaction.payment_method || "Cash",
      place: transaction.place || "",
      function_date: transaction.function_date || "",
    });
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.function_date) {
      toast.error("Date required", "Please choose a transaction date.");
      return;
    }

    setSaving(true);
    setError(null);
    const payload: TransactionPayload = {
      ...form,
      amount: Number(form.amount),
    };

    try {
      if (editingId) {
        await updateTransaction(editingId, payload);
        toast.success(
          "Transaction updated",
          `${payload.member} · ₹${payload.amount}`,
        );
      } else {
        await createTransaction(payload);
        toast.success(
          "Transaction created",
          `${payload.member} · ₹${payload.amount}`,
        );
      }
      resetForm();
      await loadTransactions(statusFilter);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : editingId
            ? "Failed to update transaction"
            : "Failed to create transaction";
      setError(message);
      toast.error(editingId ? "Update failed" : "Create failed", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await deleteTransaction(Number(id));
      toast.success("Transaction deleted");
      await loadTransactions(statusFilter);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Failed to delete transaction";
      setError(message);
      toast.error("Delete failed", message);
      throw err;
    }
  };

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
              ₹{Number(row.amount).toLocaleString("en-IN")}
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
      },
    ],
    [],
  );

  return (
    <div>
      <PageMeta
        title="Transactions | MOI Dashboard"
        description="Manage MOI transactions"
      />
      <PageBreadcrumb pageTitle="Transactions" />

      <div className="space-y-6">
        {error ? (
          <div className="rounded-lg border border-error-200 bg-error-50 px-4 py-3 text-sm text-error-600 dark:border-error-500/30 dark:bg-error-500/10 dark:text-error-400">
            {error}
          </div>
        ) : null}

        {showForm ? (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-6 dark:border-gray-800 dark:bg-white/3"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-medium text-gray-800 dark:text-white/90">
                {editingId ? "Edit Transaction" : "Add Transaction"}
              </h3>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
              >
                Cancel
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              <Field>
                <FieldLabel>Member</FieldLabel>
                <SearchableSelect
                  options={memberOptions}
                  value={form.member}
                  onChange={(member) => setForm({ ...form, member })}
                  placeholder="Select or Create"
                  emptyText="No members found."
                  emptyAction={{
                    label: "Add new member",
                    onClick: () => navigate("/members?new=1"),
                  }}
                  required
                />
              </Field>

              <Field>
                <FieldLabel>Event</FieldLabel>
                <SearchableSelect
                  options={eventOptions}
                  value={form.function}
                  onChange={(next) => setForm({ ...form, function: next })}
                  placeholder="Select event"
                  emptyText="No events found."
                  required
                />
              </Field>

              <Field>
                <FieldLabel>Type</FieldLabel>
                <SearchableSelect
                  options={TYPE_OPTIONS}
                  value={form.transaction_type}
                  onChange={(transaction_type) =>
                    setForm({ ...form, transaction_type })
                  }
                  placeholder="Select type"
                />
              </Field>

              <Field>
                <FieldLabel>Amount</FieldLabel>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                  required
                />
              </Field>

              <Field>
                <FieldLabel>Payment Method</FieldLabel>
                <SearchableSelect
                  options={PAYMENT_OPTIONS}
                  value={form.payment_method}
                  onChange={(payment_method) =>
                    setForm({ ...form, payment_method })
                  }
                  placeholder="Select payment method"
                />
              </Field>

              <Field>
                <FieldLabel>Date</FieldLabel>
                <DatePicker
                  value={form.function_date}
                  onChange={(value) =>
                    setForm({ ...form, function_date: value })
                  }
                  placeholder="dd-mm-yyyy"
                />
              </Field>

              <Field className="md:col-span-2 xl:col-span-3">
                <FieldLabel>Place</FieldLabel>
                <Input
                  value={form.place}
                  onChange={(e) => setForm({ ...form, place: e.target.value })}
                  required
                />
              </Field>
            </div>

            <div className="mt-4">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Transaction"
                    : "Save Transaction"}
              </Button>
            </div>
          </form>
        ) : null}

        <BasicTable2
          title="MOI Transactions"
          data={transactions}
          columns={columns}
          getRowId={(row) => String(row.id)}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          deleteTitle="Delete this transaction?"
          deleteDescription="This will permanently remove the MOI transaction and cannot be undone."
          emptyTitle="No transactions found"
          emptyDescription="Add a transaction after creating members and events."
          filterValue={statusFilter}
          onFilterChange={handleFilterChange}
          clientFilter={false}
          filterOptions={[...STATUS_FILTERS]}
          headerActions={
            <Button
              size="sm"
              className="h-10 rounded-[10px]"
              onClick={() => {
                setEditingId(null);
                setForm({
                  ...emptyForm,
                  function: events[0]?.event_name || "",
                });
                setShowForm(true);
              }}
            >
              Add Transaction
            </Button>
          }
        />
      </div>
    </div>
  );
}
