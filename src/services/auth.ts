import {
  apiRequest,
  clearTokens,
  getRefreshToken,
  setTokens,
  type ApiSuccess,
} from "@/common/lib/api";

export type AuthUser = {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
};

export type AuthTokens = {
  access: string;
  refresh: string;
};

export type LoginResponse = AuthTokens & {
  user: AuthUser;
};

export type RegisterPayload = {
  email: string;
  password: string;
  fname?: string;
  lname?: string;
  username?: string;
};

export async function login(email: string, password: string) {
  // Backend TokenObtainPair uses `username`; our custom view accepts email there.
  const data = await apiRequest<LoginResponse>("/api/auth/login/", {
    method: "POST",
    auth: false,
    body: { username: email, password },
  });

  setTokens(data.access, data.refresh);
  return data;
}

export async function register(payload: RegisterPayload) {
  const response = await apiRequest<ApiSuccess<LoginResponse>>(
    "/api/auth/register/",
    {
      method: "POST",
      auth: false,
      body: payload,
    },
  );

  setTokens(response.data.access, response.data.refresh);
  return response.data;
}

export async function fetchCurrentUser() {
  const response = await apiRequest<ApiSuccess<AuthUser>>("/api/auth/me/");
  return response.data;
}

export async function logout() {
  const refresh = getRefreshToken();
  try {
    if (refresh) {
      await apiRequest<ApiSuccess<null>>("/api/auth/logout/", {
        method: "POST",
        body: { refresh },
      });
    }
  } finally {
    clearTokens();
  }
}
