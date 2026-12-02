"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { PipelineRuleDto } from "@/features/pipelines/types/pipeline.types";
import type { CreatePipelineInput } from "@/features/pipelines/schemas/pipeline-schema";

export function useCreatePipeline() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: CreatePipelineInput) => {
      const response = await fetch("/api/pipelines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ActionResponse<PipelineRuleDto>;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "Failed to create pipeline.");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: queryKeys.pipelines.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
