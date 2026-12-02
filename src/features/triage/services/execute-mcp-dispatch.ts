import "server-only";

import { chat } from "@tanstack/ai";
import { getGeminiTextAdapter } from "@/lib/gemini";
import { getBuiltInMcpUrl } from "@/lib/app-url";
import {
  createManagedMcpClient,
  getFilteredMcpTools,
  type McpConnectionConfig,
} from "@/features/mcp-integration/services/mcp-client-factory";
import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";
import type { TriageClassification } from "@/features/triage/types/triage.types";

interface DispatchParams {
  classification: TriageClassification;
  sourceType: string;
  senderInfo?: string | null;
  routeTelegram: boolean;
  routeSlack: boolean;
  routeSheets: boolean;
  endpoints: McpConnectionConfig[];
}

function getAllowedBuiltInTools(params: {
  routeTelegram: boolean;
  routeSlack: boolean;
  routeSheets: boolean;
}): Set<string> {
  const allowed = new Set<string>();
  if (params.routeTelegram) allowed.add("send_telegram_message");
  if (params.routeSlack) allowed.add("post_slack_alert");
  if (params.routeSheets) allowed.add("append_google_sheet_row");
  return allowed;
}

export async function executeMcpDispatch(
  params: DispatchParams
): Promise<McpToolExecutionLog[]> {
  const allowedBuiltIn = getAllowedBuiltInTools(params);
  if (allowedBuiltIn.size === 0 && params.endpoints.every((e) => e.isBuiltIn)) {
    return [];
  }

  const endpointsToConnect: McpConnectionConfig[] =
    params.endpoints.length > 0
      ? params.endpoints
      : [
          {
            name: "Built-in TriageFlow MCP (/api/mcp)",
            transport: "http",
            serverUrl: getBuiltInMcpUrl(),
            authHeader: process.env.MCP_INTERNAL_SECRET
              ? `Bearer ${process.env.MCP_INTERNAL_SECRET}`
              : null,
            enabledTools: Array.from(allowedBuiltIn),
            isBuiltIn: true,
          },
        ];

  const clients: Awaited<ReturnType<typeof createManagedMcpClient>>[] = [];
  const executionLogs: McpToolExecutionLog[] = [];

  try {
    const gatedTools = [];

    for (const endpoint of endpointsToConnect) {
      const client = await createManagedMcpClient(endpoint);
      clients.push(client);

      const endpointTools = await getFilteredMcpTools(
        client,
        endpoint.enabledTools
      );

      for (const tool of endpointTools) {
        const nativeName = tool.metadata?.mcp?.serverToolName ?? tool.name;
        if (endpoint.isBuiltIn && !allowedBuiltIn.has(nativeName)) {
          continue;
        }

        const originalExecute = tool.execute;
        if (!originalExecute) continue;

        gatedTools.push({
          ...tool,
          execute: async (
            args: unknown,
            context?: Parameters<typeof originalExecute>[1]
          ) => {
            try {
              const result = await originalExecute(args, context);
              executionLogs.push({
                serverName: endpoint.name,
                toolName: nativeName,
                args:
                  typeof args === "object" && args !== null
                    ? (args as Record<string, unknown>)
                    : { value: args },
                status: "SUCCESS",
                output:
                  typeof result === "string" ? result : JSON.stringify(result),
              });
              return result;
            } catch (error) {
              const errMsg =
                error instanceof Error ? error.message : String(error);
              executionLogs.push({
                serverName: endpoint.name,
                toolName: nativeName,
                args:
                  typeof args === "object" && args !== null
                    ? (args as Record<string, unknown>)
                    : { value: args },
                status: "FAILED",
                output: errMsg,
              });
              throw error;
            }
          },
        });
      }
    }

    if (gatedTools.length === 0) {
      return executionLogs;
    }

    const prompt = [
      `Dispatch notifications for the following triaged event using the available MCP tools.`,
      `Timestamp: ${new Date().toISOString()}`,
      `Source: ${params.sourceType}`,
      `Sender: ${params.senderInfo || "unknown"}`,
      `Priority: ${params.classification.priority}`,
      `Category: ${params.classification.category}`,
      `Sentiment: ${params.classification.sentiment}`,
      `Summary: ${params.classification.summary}`,
      `Suggested Action: ${params.classification.suggestedAction}`,
      `Call every enabled notification/audit tool once with accurate fields.`,
    ].join("\n");

    await chat({
      adapter: getGeminiTextAdapter("gemini-2.5-flash"),
      threadId: crypto.randomUUID(),
      tools: gatedTools,
      messages: [{ role: "user", content: prompt }],
      stream: false,
      systemPrompts: [
        "You are an automated MCP notification dispatcher. Invoke the provided MCP tools to notify the team and log the event. Do not invent tools that are not provided.",
      ],
    });

    return executionLogs;
  } finally {
    await Promise.all(
      clients.map((client) => client.close().catch(() => undefined))
    );
  }
}
