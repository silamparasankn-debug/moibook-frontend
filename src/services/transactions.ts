import { apiRequest, type ApiSuccess } from "@/common/lib/api";

export type MoiTransaction = {
  id: number;
  member: string;
  function: string;
  transaction_type: string;
  amount: string | number;
  payment_method?: string;
  place?: string | null;
  function_date?: string | null;
  updated_at?: string;
};

export type TransactionPayload = {
  member: string;
  function: string;
  transaction_type: string;
  amount: number | string;
  payment_method: string;
  place: string;
  function_date: string;
};

export type TransactionFilter = {
  transaction_type?: string;
  name?: string;
  function?: string;
};

export async function getTransactions() {
  const response = await apiRequest<ApiSuccess<MoiTransaction[]>>(
    "/api/get/transactions/",
  );
  return response.data ?? [];
}

export async function createTransaction(payload: TransactionPayload) {
  const response = await apiRequest<ApiSuccess<MoiTransaction>>(
    "/api/create/transactions/",
    { method: "POST", body: payload },
  );
  return response.data;
}

export async function updateTransaction(
  id: number,
  payload: TransactionPayload,
) {
  const response = await apiRequest<ApiSuccess<MoiTransaction>>(
    `/api/update/transactions/${id}/`,
    { method: "PUT", body: payload },
  );
  return response.data;
}

export async function deleteTransaction(id: number) {
  return apiRequest<ApiSuccess<null>>(`/api/delete/transactions/${id}/`, {
    method: "DELETE",
  });
}

export async function filterTransactions(filters: TransactionFilter) {
  const params = new URLSearchParams();
  if (filters.transaction_type) {
    params.set("transaction_type", filters.transaction_type);
  }
  if (filters.name) {
    params.set("name", filters.name);
  }
  if (filters.function) {
    params.set("function", filters.function);
  }

  const query = params.toString();
  const response = await apiRequest<
    ApiSuccess<MoiTransaction[]> & { total_count?: number }
  >(`/api/get/transactions/filter/${query ? `?${query}` : ""}`);

  return {
    data: response.data ?? [],
    totalCount: response.total_count ?? response.data?.length ?? 0,
  };
}

export type MemberFilterTotals = {
  total_received: number | string;
  total_given: number | string;
};

export type MemberFilterMember = {
  id: number;
  name: string;
  slug: string;
  phonenumber?: string | null;
  relationship_name?: string | null;
  relation?: string | null;
};

export type MemberFilterParams = {
  slug?: string;
  name?: string;
  member_id?: number | string;
};

export async function filterMemberTransactions(params: MemberFilterParams) {
  const search = new URLSearchParams();
  if (params.slug) search.set("slug", params.slug);
  if (params.name) search.set("name", params.name);
  if (params.member_id !== undefined && params.member_id !== null) {
    search.set("member_id", String(params.member_id));
  }

  const query = search.toString();
  const response = await apiRequest<
    ApiSuccess<MoiTransaction[]> & {
      total_amount?: MemberFilterTotals;
      member?: MemberFilterMember;
      total_count?: number;
    }
  >(`/api/get/users/filter/${query ? `?${query}` : ""}`);

  return {
    data: response.data ?? [],
    totalAmount: {
      total_received: response.total_amount?.total_received ?? 0,
      total_given: response.total_amount?.total_given ?? 0,
    },
    member: response.member ?? null,
    totalCount: response.total_count ?? response.data?.length ?? 0,
  };
}

export type MyTransactionFilter = {
  event_name?: string;
  member_name?: string;
  function_date?: string;
  year?: string | number;
};

export async function filterMyTransactions(filters: MyTransactionFilter = {}) {
  const params = new URLSearchParams();
  if (filters.event_name) params.set("event_name", filters.event_name);
  if (filters.member_name) params.set("member_name", filters.member_name);
  if (filters.function_date) params.set("function_date", filters.function_date);
  if (filters.year !== undefined && filters.year !== null && filters.year !== "") {
    params.set("year", String(filters.year));
  }

  const query = params.toString();
  const response = await apiRequest<
    ApiSuccess<MoiTransaction[]> & {
      total_amount?: number | string;
      total_members?: number | string;
      total_count?: number;
    }
  >(`/api/get/my-transactions/filter/${query ? `?${query}` : ""}`);

  return {
    data: response.data ?? [],
    totalAmount: Number(response.total_amount ?? 0),
    totalMembers: Number(response.total_members ?? 0),
    totalCount: response.total_count ?? response.data?.length ?? 0,
  };
}
