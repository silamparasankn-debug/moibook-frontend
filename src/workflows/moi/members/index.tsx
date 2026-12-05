import BasicTable2, {
  AvatarCell,
  type BasicTableColumn,
} from "@/common/components/basic-table-2";
import { PageBreadcrumb } from "@/common/components/page-breadcrumb";
import { PageMeta } from "@/common/components/page-meta";
import { SearchableSelect } from "@/common/components/searchable-select";
import { Badge } from "@/common/ui/badge";
import { Button } from "@/common/ui/button";
import { Field, FieldLabel } from "@/common/ui/field";
import { Input } from "@/common/ui/input";
import { toast } from "@/common/ui/toast";
import { ApiError } from "@/common/lib/api";
import {
  createMember,
  deleteMember,
  getMembers,
  updateMember,
  type Member,
  type MemberPayload,
} from "@/services/members";
import { memberPath } from "@/common/utils";
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";

const RELATION_OPTIONS = ["Relative", "Friend", "Neighbor"] as const;

const RELATION_SELECT_OPTIONS = RELATION_OPTIONS.map((option) => ({
  value: option,
  label: option,
}));

const emptyForm: MemberPayload = {
  name: "",
  phonenumber: "",
  relationship_name: "",
  relation: "Friend",
};

const relationBadgeColor: Record<
  string,
  "primary" | "success" | "warning" | "info"
> = {
  Friend: "primary",
  Relative: "success",
  Neighbor: "warning",
};

export default function MembersPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [members, setMembers] = useState<Member[]>([]);
  const [form, setForm] = useState<MemberPayload>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      setMembers(await getMembers());
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load members";
      setError(message);
      toast.error("Failed to load members", message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadMembers();
  }, []);

  useEffect(() => {
    if (searchParams.get("new") !== "1") return;
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    navigate("/members", { replace: true });
  }, [navigate, searchParams]);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (id: string) => {
    const member = members.find((item) => String(item.id) === id);
    if (!member) return;
    setEditingId(member.id);
    setForm({
      name: member.name,
      phonenumber: member.phonenumber ?? "",
      relationship_name: member.relationship_name ?? "",
      relation: member.relation ?? "Friend",
    });
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateMember(editingId, form);
        toast.success("Member updated", form.name);
      } else {
        await createMember(form);
        toast.success("Member created", form.name);
      }
      resetForm();
      await loadMembers();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : editingId
            ? "Failed to update member"
            : "Failed to create member";
      setError(message);
      toast.error(editingId ? "Update failed" : "Create failed", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await deleteMember(Number(id));
      toast.success("Member deleted");
      await loadMembers();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to delete member";
      setError(message);
      toast.error("Delete failed", message);
      throw err;
    }
  };

  const columns = useMemo<BasicTableColumn<Member>[]>(
    () => [
      {
        id: "id",
        header: "Serial No.",
        cell: (_row, index) => (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-400">
            {index + 1}
          </span>
        ),
        getSearchText: (row) => `MB${row.id} ${row.name}`,
      },
      {
        id: "member",
        header: "Member",
        cell: (row) => (
          <AvatarCell
            title={row.name}
            subtitle={row.phonenumber}
            seed={row.name}
            to={memberPath(row.name)}
          />
        ),
        getSearchText: (row) =>
          `${row.name} ${row.phonenumber ?? ""} ${row.relationship_name ?? ""}`,
      },
      {
        id: "relationship_name",
        header: "Related To",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {row.relationship_name || "—"}
          </span>
        ),
        getSearchText: (row) => row.relationship_name ?? "",
      },
      {
        id: "relation",
        header: "Relation",
        cell: (row) => (
          <Badge
            variant="light"
            size="sm"
            color={relationBadgeColor[row.relation ?? ""] ?? "info"}
          >
            {row.relation || "—"}
          </Badge>
        ),
        getSearchText: (row) => row.relation ?? "",
        getFilterValue: (row) => row.relation ?? "",
      },
      {
        id: "created_at",
        header: "Created",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {new Date(row.created_at).toLocaleDateString()}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageMeta
        title="Members | MOI Dashboard"
        description="Manage MOI members"
      />
      <PageBreadcrumb pageTitle="Members" />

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
                {editingId ? "Edit Member" : "Add Member"}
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Phone</FieldLabel>
                <Input
                  value={form.phonenumber}
                  onChange={(e) =>
                    setForm({ ...form, phonenumber: e.target.value })
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Related To</FieldLabel>
                <Input
                  value={form.relationship_name}
                  onChange={(e) =>
                    setForm({ ...form, relationship_name: e.target.value })
                  }
                  required
                />
              </Field>
              <Field>
                <FieldLabel>Relation</FieldLabel>
                <SearchableSelect
                  options={RELATION_SELECT_OPTIONS}
                  value={form.relation}
                  onChange={(relation) => setForm({ ...form, relation })}
                  placeholder="Select relation"
                />
              </Field>
            </div>
            <div className="mt-4">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Member"
                    : "Save Member"}
              </Button>
            </div>
          </form>
        ) : null}

        <BasicTable2
          title="Members"
          data={members}
          columns={columns}
          getRowId={(row) => String(row.id)}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          deleteTitle="Delete this member?"
          deleteDescription="This will permanently remove the member and cannot be undone."
          emptyTitle="No members found"
          emptyDescription="Add a member to start tracking MOI records."
          filterColumnId="relation"
          filterOptions={[
            { value: "all", label: "All" },
            { value: "Friend", label: "Friend" },
            { value: "Relative", label: "Relative" },
            { value: "Neighbor", label: "Neighbor" },
          ]}
          headerActions={
            <Button
              size="sm"
              className="h-10 rounded-[10px]"
              onClick={() => {
                setEditingId(null);
                setForm(emptyForm);
                setShowForm(true);
              }}
            >
              Add Member
            </Button>
          }
        />
      </div>
    </div>
  );
}
