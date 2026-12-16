"use client";

import { useQuery } from "@tanstack/react-query";
import { authApi, ME_QUERY_KEY, type SessionData } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";

/** Asks the backend "who is logged in?". Returns null when nobody is. */
async function loadUser({ signal }: { signal: AbortSignal }): Promise<SessionData | null> {
  try {
    return await authApi.me(signal);
  } catch (error) {
    const notLoggedIn = error instanceof ApiError && error.status === 401;
    if (notLoggedIn) {
      return null;
    }
    throw error;
  }
}

/**
 * Use this in any component to know who is logged in.
 *   const { user, isLoggedIn } = useUser();
 */
export function useUser() {
  const query = useQuery({ queryKey: ME_QUERY_KEY, queryFn: loadUser });
  const session = query.data ?? null;

  return {
    user: session ? session.user : null,
    isLoading: query.isPending,
    isLoggedIn: session !== null,
    needsWelcome: session ? session.needsOnboarding : false,
  };
}
