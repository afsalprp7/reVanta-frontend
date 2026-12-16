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

async function request<T>(method: Method, path: string, options: RequestOptions = {}): Promise<T> {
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
      // Send/receive the httpOnly auth cookies (set by the backend in Step 2).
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
 * Step 2 adds: on 401 TOKEN_EXPIRED → call /auth/refresh once, then retry.
 */
export const api = {
  get: <T>(path: string, options?: Omit<RequestOptions, "body">) => request<T>("GET", path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("POST", path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PATCH", path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PUT", path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>("DELETE", path, options),
};
