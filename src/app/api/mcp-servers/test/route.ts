import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { testMcpConnectionSchema } from "@/features/mcp-integration/schemas/mcp-schema";
import { testMcpHandshake } from "@/features/mcp-integration/services/mcp-client-factory";
import type { ActionResponse } from "@/types/action-response";
import type { DiscoveredMcpTool } from "@/features/mcp-integration/types/mcp.types";

export async function POST(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = testMcpConnectionSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid MCP test request.",
        errors: parsed.error.flatten().fieldErrors,
      } satisfies ActionResponse,
      { status: 400 }
    );
  }

  try {
    let endpointConfig: {
      name: string;
      transport: "http" | "sse";
      serverUrl: string;
      authHeader?: string | null;
      isBuiltIn?: boolean;
    } = {
      name: "MCP Test",
      transport: parsed.data.transport,
      serverUrl: parsed.data.serverUrl,
      authHeader: parsed.data.authHeader ?? null,
      isBuiltIn: false,
    };

    if (parsed.data.endpointId) {
      const saved = await db.mcpEndpoint.findFirst({
        where: { id: parsed.data.endpointId, userId: session.user.id },
      });
      if (saved) {
        endpointConfig = {
          name: saved.name,
          transport: saved.transport === "sse" ? "sse" : "http",
          serverUrl: saved.serverUrl,
          authHeader: saved.authHeader,
          isBuiltIn: saved.isBuiltIn,
        };
      }
    }

    const tools = await testMcpHandshake(endpointConfig);
    return Response.json({
      success: true,
      message: `Handshake succeeded. Discovered ${tools.length} tool(s).`,
      data: tools,
    } satisfies ActionResponse<DiscoveredMcpTool[]>);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "MCP handshake failed.";
    return Response.json(
      {
        success: false,
        message,
      } satisfies ActionResponse,
      { status: 502 }
    );
  }
}
