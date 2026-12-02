"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import { simulateWebhookAction } from "@/features/triage/actions/simulate-webhook";
import type { SimulateWebhookInput } from "@/features/triage/schemas/triage-schema";

export function useSimulateWebhook() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: SimulateWebhookInput) => {
      const res = await simulateWebhookAction(input);
      if (!res.success) {
        throw new Error(res.message);
      }
      return res;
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
