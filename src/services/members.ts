import { apiRequest, type ApiSuccess } from "@/common/lib/api";

export type Member = {
  id: number;
  name: string;
  phonenumber: string | null;
  relationship_name: string | null;
  relation: string | null;
  created_at: string;
  updated_at: string;
};

export type MemberPayload = {
  name: string;
  phonenumber: string;
  relationship_name: string;
  relation: string;
};

export async function getMembers() {
  const response = await apiRequest<ApiSuccess<Member[]>>(
    "/api/get/new-members/",
  );
  return response.data ?? [];
}

export async function createMember(payload: MemberPayload) {
  const response = await apiRequest<ApiSuccess<Member>>(
    "/api/create/new-members/",
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function updateMember(id: number, payload: MemberPayload) {
  const response = await apiRequest<ApiSuccess<Member>>(
    `/api/update/new-members/${id}/`,
    { method: "PUT", body: payload },
  );
  return response.data;
}

export async function deleteMember(id: number) {
  return apiRequest<ApiSuccess<null>>(`/api/delete/new-members/${id}/`, {
    method: "DELETE",
  });
}
