import { apiRequest, type ApiSuccess } from "@/common/lib/api";

export type FunctionEvent = {
  id: number;
  event_name: string;
  created_at: string;
  updated_at: string;
};

export type EventPayload = {
  event_name: string;
};

export async function getEvents() {
  const response = await apiRequest<ApiSuccess<FunctionEvent[]>>(
    "/api/get/events/",
  );
  return response.data ?? [];
}

export async function createEvent(payload: EventPayload) {
  const response = await apiRequest<ApiSuccess<FunctionEvent>>(
    "/api/create/events/",
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function updateEvent(id: number, payload: EventPayload) {
  const response = await apiRequest<ApiSuccess<FunctionEvent>>(
    `/api/update/events/${id}/`,
    { method: "PUT", body: payload },
  );
  return response.data;
}

export async function deleteEvent(id: number) {
  return apiRequest<ApiSuccess<null>>(`/api/delete/events/${id}/`, {
    method: "DELETE",
  });
}
