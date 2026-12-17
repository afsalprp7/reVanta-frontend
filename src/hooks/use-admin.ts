"use client";

import { useQuery } from "@tanstack/react-query";
import { adminAuthApi, ADMIN_QUERY_KEY, type CurrentAdmin } from "@/lib/api/admin-auth";
import { ApiError } from "@/lib/api/client";

/** What we know about the admin login on this page. */
interface AdminState {
  admin: CurrentAdmin | null;
  /** This network (IP address) is not on the allowed list. */
  ipBlocked: boolean;
}

/** Asks the backend "which admin is logged in?". */
async function loadAdmin({ signal }: { signal: AbortSignal }): Promise<AdminState> {
  try {
    const { admin } = await adminAuthApi.me(signal);
    return { admin, ipBlocked: false };
  } catch (error) {
    if (error instanceof ApiError && error.code === "IP_NOT_ALLOWED") {
      return { admin: null, ipBlocked: true };
    }
    if (error instanceof ApiError && error.status === 401) {
      return { admin: null, ipBlocked: false };
    }
    throw error;
  }
}

/**
 * Use this in admin pages to know which admin is logged in.
 *   const { admin, isLoggedIn } = useAdmin();
 */
export function useAdmin() {
  const query = useQuery({ queryKey: ADMIN_QUERY_KEY, queryFn: loadAdmin });
  const admin = query.data ? query.data.admin : null;

  return {
    admin,
    isLoading: query.isPending,
    isLoggedIn: admin !== null,
    ipBlocked: query.data ? query.data.ipBlocked : false,
  };
}
