"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import type { ActionResponse } from "@/types/action-response";
import type { DiscoveredMcpTool } from "@/features/mcp-integration/types/mcp.types";
import type { TestMcpConnectionInput } from "@/features/mcp-integration/schemas/mcp-schema";

export function useTestMcpConnection() {
  return useMutation({
    mutationFn: async (input: TestMcpConnectionInput) => {
      const response = await fetch("/api/mcp-servers/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      const json = (await response.json()) as ActionResponse<
        DiscoveredMcpTool[]
      >;
      if (!response.ok || !json.success) {
        throw new Error(json.message || "MCP handshake failed.");
      }
      return json;
    },
    onSuccess: (res) => {
      toast.success(res.message);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
}
