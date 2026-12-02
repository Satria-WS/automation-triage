"use client";

import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { McpEndpointDto } from "@/features/mcp-integration/types/mcp.types";

async function fetchMcpServers(): Promise<McpEndpointDto[]> {
  const response = await fetch("/api/mcp-servers");
  const json = (await response.json()) as ActionResponse<McpEndpointDto[]>;
  if (!response.ok || !json.success) {
    throw new Error(json.message || "Failed to load MCP servers.");
  }
  return json.data ?? [];
}

export function useMcpServersQuery() {
  return useQuery({
    queryKey: queryKeys.mcpServers.list(),
    queryFn: fetchMcpServers,
  });
}
