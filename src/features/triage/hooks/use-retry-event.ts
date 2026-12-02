"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

export function useRetryEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (eventId: string) => {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "POST",
      });
      const json = (await response.json()) as ActionResponse<TriageEventDto>;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "Failed to retry event.");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: queryKeys.triage.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
