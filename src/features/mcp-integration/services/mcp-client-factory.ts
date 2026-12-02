import "server-only";

import { createMCPClient, type MCPClient } from "@tanstack/ai-mcp";
import { getBuiltInMcpUrl } from "@/lib/app-url";
import type { DiscoveredMcpTool } from "@/features/mcp-integration/types/mcp.types";

export interface McpConnectionConfig {
  name: string;
  transport: string;
  serverUrl: string;
  authHeader?: string | null;
  enabledTools?: string[];
  isBuiltIn?: boolean;
}

function resolveTransportConfig(config: McpConnectionConfig) {
  const url = config.isBuiltIn ? getBuiltInMcpUrl() : config.serverUrl;
  const headers: Record<string, string> = {};

  if (config.authHeader?.trim()) {
    headers["Authorization"] = config.authHeader.trim();
  } else if (config.isBuiltIn && process.env.MCP_INTERNAL_SECRET?.trim()) {
    headers["Authorization"] =
      `Bearer ${process.env.MCP_INTERNAL_SECRET.trim()}`;
  }

  const transportType = config.transport === "sse" ? "sse" : "http";

  return {
    type: transportType as "http" | "sse",
    url,
    headers: Object.keys(headers).length > 0 ? headers : undefined,
  };
}

export async function createManagedMcpClient(config: McpConnectionConfig) {
  const transport = resolveTransportConfig(config);
  return createMCPClient({
    name: "triageflow-ai-client",
    version: "1.1.0",
    transport,
  });
}

export async function getFilteredMcpTools(
  client: MCPClient,
  enabledTools?: string[]
) {
  const allTools = await client.tools();
  if (!enabledTools || enabledTools.length === 0) {
    return allTools;
  }
  const allowlist = new Set(enabledTools);
  return allTools.filter((tool) => {
    const nativeName = tool.metadata?.mcp?.serverToolName ?? tool.name;
    return allowlist.has(nativeName) || allowlist.has(tool.name);
  });
}

export async function testMcpHandshake(
  config: McpConnectionConfig
): Promise<DiscoveredMcpTool[]> {
  const client = await createManagedMcpClient(config);
  try {
    const tools = await client.tools();
    return tools.map((tool) => ({
      name: tool.metadata?.mcp?.serverToolName ?? tool.name,
      title: tool.metadata?.mcp?.title,
      description: tool.description,
    }));
  } finally {
    await client.close().catch(() => undefined);
  }
}
