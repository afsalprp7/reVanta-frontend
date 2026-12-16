"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@/i18n/navigation";
import { authApi, ME_QUERY_KEY } from "@/lib/api/auth";

/**
 * Logs the user out and goes to the home page.
 *   const logout = useLogout();  logout.mutate();
 */
export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => authApi.logout(),
    // Runs on success and on failure: either way, forget the user in this tab.
    onSettled: () => {
      queryClient.clear();
      queryClient.setQueryData(ME_QUERY_KEY, null);
      router.replace("/");
    },
  });
}
