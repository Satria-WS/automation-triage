"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys, type TriageEventFilters } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

async function fetchTriageEvents(
  filters: TriageEventFilters
): Promise<TriageEventDto[]> {
  const params = new URLSearchParams();
  if (filters.priority) params.set("priority", filters.priority);
  if (filters.status) params.set("status", filters.status);
  if (filters.pipelineId) params.set("pipelineId", filters.pipelineId);
  if (filters.search) params.set("search", filters.search);

  const response = await fetch(`/api/events?${params.toString()}`);
  const json = (await response.json()) as ActionResponse<TriageEventDto[]>;
  if (!response.ok || !json.success) {
    throw new Error(json.message || "Failed to load triage events.");
  }
  return json.data ?? [];
}

export function useTriageEventsQuery(filters: TriageEventFilters = {}) {
  return useQuery({
    queryKey: queryKeys.triage.list(filters),
    queryFn: () => fetchTriageEvents(filters),
    refetchInterval: 5000,
  });
}
