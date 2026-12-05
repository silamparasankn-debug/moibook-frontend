import BasicTable2, {
  type BasicTableColumn,
} from "@/common/components/basic-table-2";
import { PageBreadcrumb } from "@/common/components/page-breadcrumb";
import { PageMeta } from "@/common/components/page-meta";
import { Button } from "@/common/ui/button";
import { Field, FieldLabel } from "@/common/ui/field";
import { Input } from "@/common/ui/input";
import { toast } from "@/common/ui/toast";
import { ApiError } from "@/common/lib/api";
import {
  createEvent,
  deleteEvent,
  getEvents,
  updateEvent,
  type FunctionEvent,
} from "@/services/events";
import { useEffect, useMemo, useState } from "react";

export default function EventsPage() {
  const [events, setEvents] = useState<FunctionEvent[]>([]);
  const [eventName, setEventName] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      setEvents(await getEvents());
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to load events";
      setError(message);
      toast.error("Failed to load events", message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadEvents();
  }, []);

  const resetForm = () => {
    setEventName("");
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (id: string) => {
    const event = events.find((item) => String(item.id) === id);
    if (!event) return;
    setEditingId(event.id);
    setEventName(event.event_name);
    setShowForm(true);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      if (editingId) {
        await updateEvent(editingId, { event_name: eventName });
        toast.success("Event updated", eventName);
      } else {
        await createEvent({ event_name: eventName });
        toast.success("Event created", eventName);
      }
      resetForm();
      await loadEvents();
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : editingId
            ? "Failed to update event"
            : "Failed to create event";
      setError(message);
      toast.error(editingId ? "Update failed" : "Create failed", message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await deleteEvent(Number(id));
      toast.success("Event deleted");
      await loadEvents();
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Failed to delete event";
      setError(message);
      toast.error("Delete failed", message);
      throw err;
    }
  };

  const columns = useMemo<BasicTableColumn<FunctionEvent>[]>(
    () => [
      {
        id: "id",
        header: "Serial No.",
        cell: (_row, index) => (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-400">
            {index + 1}
          </span>
        ),
        getSearchText: (row) => `EV${row.id} ${row.event_name}`,
      },
      {
        id: "event_name",
        header: "Event Name",
        cell: (row) => (
          <span className="text-sm font-medium text-gray-800 dark:text-white/90">
            {row.event_name}
          </span>
        ),
        getSearchText: (row) => row.event_name,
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
      {
        id: "updated_at",
        header: "Updated",
        cell: (row) => (
          <span className="text-sm text-gray-700 dark:text-gray-400">
            {new Date(row.updated_at).toLocaleDateString()}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div>
      <PageMeta
        title="Events | MOI Dashboard"
        description="Manage function events"
      />
      <PageBreadcrumb pageTitle="Events" />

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
                {editingId ? "Edit Event" : "Add Event"}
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
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
              <Field className="w-full sm:max-w-md">
                <FieldLabel>Event Name</FieldLabel>
                <Input
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  placeholder="Wedding, Housewarming..."
                  required
                />
              </Field>
              <Button type="submit" disabled={saving || !eventName.trim()}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Event"
                    : "Save Event"}
              </Button>
            </div>
          </form>
        ) : null}

        <BasicTable2
          title="Events"
          data={events}
          columns={columns}
          getRowId={(row) => String(row.id)}
          loading={loading}
          onEdit={handleEdit}
          onDelete={handleDelete}
          deleteTitle="Delete this event?"
          deleteDescription="This will permanently remove the event. Related transactions may also be affected."
          emptyTitle="No events found"
          emptyDescription="Create an event to start recording MOI transactions."
          headerActions={
            <Button
              size="sm"
              className="h-10 rounded-[10px]"
              onClick={() => {
                setEditingId(null);
                setEventName("");
                setShowForm(true);
              }}
            >
              Add Event
            </Button>
          }
        />
      </div>
    </div>
  );
}
