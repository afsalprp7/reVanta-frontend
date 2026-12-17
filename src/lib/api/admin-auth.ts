import { api } from "./client";

export type AdminRole = "SUPER_ADMIN" | "VERIFIER" | "SUPPORT";

export interface CurrentAdmin {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

/** React Query key for the logged-in admin. */
export const ADMIN_QUERY_KEY = ["admin", "me"] as const;

export const adminAuthApi = {
  login: (email: string, password: string) => api.post<void>("/admin/auth/login", { email, password }),
  verifyCode: (email: string, code: string) =>
    api.post<{ admin: CurrentAdmin }>("/admin/auth/verify-otp", { email, code }),
  me: (signal?: AbortSignal) => api.get<{ admin: CurrentAdmin }>("/admin/auth/me", { signal }),
  logout: () => api.post<void>("/admin/auth/logout"),
};
