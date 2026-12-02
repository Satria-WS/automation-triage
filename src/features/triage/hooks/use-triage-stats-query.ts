"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { TriageStatsDto } from "@/features/triage/types/triage.types";

async function fetchTriageStats(): Promise<TriageStatsDto> {
  const response = await fetch("/api/events?mode=stats");
  const json = (await response.json()) as ActionResponse<TriageStatsDto>;
  if (!response.ok || !json.success || !json.data) {
    throw new Error(json.message || "Failed to load triage stats.");
  }
  return json.data;
}

export function useTriageStatsQuery() {
  return useQuery({
    queryKey: queryKeys.triage.stats(),
    queryFn: fetchTriageStats,
    refetchInterval: 5000,
  });
}
