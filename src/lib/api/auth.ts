import { api } from "./client";

export type UserRole = "SELLER" | "LOCAL_SHOP" | "WHOLESALER" | "INVESTOR";

export interface CurrentUser {
  id: string;
  email: string;
  name: string | null;
  roles: UserRole[];
}

export interface SessionData {
  user: CurrentUser;
  /** True until the one-time welcome screen (name + what they want to do) is done. */
  needsOnboarding: boolean;
}

/** The 3 choices on the welcome screen. */
export type WelcomeChoice = "SELL" | "LOCAL_SHOP" | "WHOLESALER";

/** React Query key for the logged-in user. */
export const ME_QUERY_KEY = ["auth", "me"] as const;

export const authApi = {
  requestCode: (email: string) => api.post<void>("/auth/otp/request", { email }),
  verifyCode: (email: string, code: string) => api.post<SessionData>("/auth/otp/verify", { email, code }),
  me: (signal?: AbortSignal) => api.get<SessionData>("/auth/me", { signal }),
  logout: () => api.post<void>("/auth/logout"),
  saveWelcome: (name: string, intent: WelcomeChoice) =>
    api.patch<SessionData>("/users/me/onboarding", { name, intent }),
};
