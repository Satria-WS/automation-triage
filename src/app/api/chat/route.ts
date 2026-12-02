import { chat, toServerSentEventsResponse } from "@tanstack/ai";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { getGeminiTextAdapter } from "@/lib/gemini";
import { getBuiltInMcpUrl } from "@/lib/app-url";
import {
  createManagedMcpClient,
  getFilteredMcpTools,
} from "@/features/mcp-integration/services/mcp-client-factory";

export async function POST(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const messages = Array.isArray(body?.messages) ? body.messages : [];

  const endpoints = await db.mcpEndpoint.findMany({
    where: { userId: session.user.id, isActive: true },
  });

  const recentEvents = await db.triageEvent.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 10,
    select: {
      id: true,
      priority: true,
      category: true,
      sentiment: true,
      summary: true,
      status: true,
      createdAt: true,
    },
  });

  const configs =
    endpoints.length > 0
      ? endpoints
      : [
          {
            name: "Built-in TriageFlow MCP (/api/mcp)",
            transport: "http",
            serverUrl: getBuiltInMcpUrl(),
            authHeader: process.env.MCP_INTERNAL_SECRET
              ? `Bearer ${process.env.MCP_INTERNAL_SECRET}`
              : null,
            enabledTools: [
              "send_telegram_message",
              "append_google_sheet_row",
              "post_slack_alert",
            ],
            isBuiltIn: true,
          },
        ];

  const clients: Awaited<ReturnType<typeof createManagedMcpClient>>[] = [];

  try {
    const tools = [];
    for (const cfg of configs) {
      const client = await createManagedMcpClient(cfg);
      clients.push(client);
      const filtered = await getFilteredMcpTools(client, cfg.enabledTools);
      tools.push(...filtered);
    }

    const stream = chat({
      adapter: getGeminiTextAdapter("gemini-2.5-flash"),
      threadId:
        typeof body?.threadId === "string" && body.threadId
          ? body.threadId
          : `copilot-${session.user.id}`,
      messages,
      tools,
      systemPrompts: [
        `You are the TriageFlow AI Copilot. Help the operator inspect recent triage events and execute MCP notification tools on demand.\nRecent events snapshot:\n${JSON.stringify(recentEvents, null, 2)}`,
      ],
    });

    return toServerSentEventsResponse(stream);
  } catch (error) {
    await Promise.all(clients.map((c) => c.close().catch(() => undefined)));
    const message =
      error instanceof Error ? error.message : "Copilot chat failed.";
    return Response.json({ error: message }, { status: 500 });
  }
}
