"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { PipelineRuleDto } from "@/features/pipelines/types/pipeline.types";

async function fetchPipelines(): Promise<PipelineRuleDto[]> {
  const response = await fetch("/api/pipelines");
  const json = (await response.json()) as ActionResponse<PipelineRuleDto[]>;
  if (!response.ok || !json.success) {
    throw new Error(json.message || "Failed to load pipelines.");
  }
  return json.data ?? [];
}

export function usePipelinesQuery() {
  return useQuery({
    queryKey: queryKeys.pipelines.list(),
    queryFn: fetchPipelines,
  });
}
