"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { adminAuthApi, ADMIN_QUERY_KEY } from "@/lib/api/admin-auth";

/** Logs the admin out and goes back to the admin login page. */
export function useAdminLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => adminAuthApi.logout(),
    // Runs on success and on failure: either way, forget the admin in this tab.
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(ADMIN_QUERY_KEY, { admin: null, ipBlocked: false });
      router.replace("/admin/login");
    },
  });
}
