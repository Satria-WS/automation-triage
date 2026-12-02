"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { queryKeys } from "@/lib/query-keys";
import type { ActionResponse } from "@/types/action-response";
import type { McpEndpointDto } from "@/features/mcp-integration/types/mcp.types";
import type { RegisterMcpServerInput } from "@/features/mcp-integration/schemas/mcp-schema";

export function useRegisterMcpServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: RegisterMcpServerInput) => {
      const response = await fetch("/api/mcp-servers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ActionResponse<McpEndpointDto>;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "Failed to register MCP server.");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: queryKeys.mcpServers.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}

export function useDeleteMcpServer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/mcp-servers?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = (await response.json()) as ActionResponse<null>;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "Failed to delete MCP server.");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: queryKeys.mcpServers.all });
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
