import { env } from "@/env";
import type { ApiFailure, ApiSuccess } from "./types";

/** Every failed API call throws this, so callers can check `error.code`. */
export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type Method = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface RequestOptions {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  signal?: AbortSignal;
  timeoutMs?: number;
}

const DEFAULT_TIMEOUT_MS = 15_000;

const buildUrl = (path: string, query?: RequestOptions["query"]): string => {
  // Paths are always relative to the API base, never a full URL: the client
  // can't be tricked into sending our cookies to another site.
  if (!path.startsWith("/") || path.startsWith("//")) {
    throw new Error(`API path must start with a single "/": ${path}`);
  }
  const url = new URL(env.NEXT_PUBLIC_API_URL + path);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
};

/**
 * These never trigger a refresh-and-retry (that would loop, or hide a wrong code). /auth/me does.
 * Admin calls never do either: admins have their own login, not the user one.
 */
const isAuthPath = (path: string) =>
  path.startsWith("/auth/otp/") ||
  path === "/auth/refresh" ||
  path.startsWith("/auth/logout") ||
  path.startsWith("/admin/");

/** Errors that mean "your 15-minute access cookie is gone or old", fixable by a refresh. */
const isSessionExpired = (error: unknown) =>
  error instanceof ApiError && error.status === 401 && (error.code === "TOKEN_EXPIRED" || error.code === "UNAUTHORIZED");

// One refresh at a time: if 5 requests expire together, they all wait for the same refresh.
let refreshing: Promise<boolean> | null = null;

const refreshSession = (): Promise<boolean> => {
  refreshing ??= send<unknown>("POST", "/auth/refresh")
    .then(() => true)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

async function request<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  try {
    return await send<T>(method, path, options);
  } catch (error) {
    if (isAuthPath(path) || !isSessionExpired(error)) throw error;
    // Refresh once, then retry once. If refresh fails the user is logged out: rethrow the original 401.
    if (!(await refreshSession())) throw error;
    return send<T>(method, path, options);
  }
}

async function send<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
  const { body, query, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options;

  // Timeout + caller cancellation, written by hand instead of AbortSignal.any()
  // (missing on iOS < 17.4, which many users' phones still run).
  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onCallerAbort = () => controller.abort();
  signal?.addEventListener("abort", onCallerAbort, { once: true });

  let response: Response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      // Send/receive the httpOnly auth cookies set by the backend.
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body !== undefined && { "Content-Type": "application/json" }),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if (timedOut) throw new ApiError(0, "TIMEOUT", "The server took too long to respond");
    if (signal?.aborted) throw error; // cancelled by the caller (e.g. React Query), not a failure
    throw new ApiError(0, "NETWORK_ERROR", "Could not reach the server. Check your connection.");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onCallerAbort);
  }

  const payload = (await response.json().catch(() => null)) as ApiSuccess<T> | ApiFailure | null;

  if (!response.ok || !payload || payload.success === false) {
    const failure = payload && payload.success === false ? payload : null;
    throw new ApiError(
      response.status,
      failure?.error.code ?? "UNKNOWN_ERROR",
      failure?.message ?? `Request failed (${response.status})`,
      failure?.error.details,
    );
  }

  return payload.data as T;
}

/**
 * The only way the frontend talks to the backend.
 *   const shops = await api.get<Shop[]>("/shops/nearby", { query: { lat, lng } });
 * When the 15-minute login cookie has expired, it refreshes the session once and retries.
 */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "body">) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("POST", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PATCH", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PUT", path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
};
