"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { PipelineRuleDto } from "@/features/pipelines/types/pipeline.types";
import type { TogglePipelineInput } from "@/features/pipelines/schemas/pipeline-schema";

export function useTogglePipeline() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: TogglePipelineInput) => {
      const response = await fetch("/api/pipelines", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ActionResponse<PipelineRuleDto>;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "Failed to update pipeline.");
      }
      return json;
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.pipelines.list() });
      const previous = queryClient.getQueryData<PipelineRuleDto[]>(
        queryKeys.pipelines.list()
      );
      if (previous) {
        queryClient.setQueryData<PipelineRuleDto[]>(
          queryKeys.pipelines.list(),
          previous.map((item) =>
            item.id === input.id
              ? { ...item, [input.field]: input.value }
              : item
          )
        );
      }
      return { previous };
    },
    onError: (error: Error, _vars, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.pipelines.list(), context.previous);
      }
      toast.error(error.message);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.pipelines.all });
    },
  });
}
