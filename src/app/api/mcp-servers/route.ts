import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { getBuiltInMcpUrl } from "@/lib/app-url";
import { registerMcpServerSchema } from "@/features/mcp-integration/schemas/mcp-schema";
import type { ActionResponse } from "@/types/action-response";
import type { McpEndpointDto } from "@/features/mcp-integration/types/mcp.types";

function toDto(e: {
  id: string;
  userId: string;
  name: string;
  transport: string;
  serverUrl: string;
  authHeader: string | null;
  enabledTools: string[];
  isBuiltIn: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): McpEndpointDto {
  return {
    ...e,
    serverUrl: e.isBuiltIn ? getBuiltInMcpUrl() : e.serverUrl,
    authHeader: e.authHeader ? "••••••••" : null,
    createdAt: e.createdAt.toISOString(),
    updatedAt: e.updatedAt.toISOString(),
  };
}

export async function GET(): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const endpoints = await db.mcpEndpoint.findMany({
    where: { userId: session.user.id },
    orderBy: [{ isBuiltIn: "desc" }, { createdAt: "desc" }],
  });

  return Response.json({
    success: true,
    message: "MCP endpoints loaded.",
    data: endpoints.map(toDto),
  } satisfies ActionResponse<McpEndpointDto[]>);
}

export async function POST(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = registerMcpServerSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Validation failed.",
        errors: parsed.error.flatten().fieldErrors,
      } satisfies ActionResponse,
      { status: 400 }
    );
  }

  const created = await db.mcpEndpoint.create({
    data: {
      userId: session.user.id,
      name: parsed.data.name,
      transport: parsed.data.transport,
      serverUrl: parsed.data.serverUrl,
      authHeader: parsed.data.authHeader?.trim() || null,
      enabledTools: parsed.data.enabledTools,
      isBuiltIn: false,
      isActive: true,
    },
  });

  return Response.json(
    {
      success: true,
      message: "MCP server registered.",
      data: toDto(created),
    } satisfies ActionResponse<McpEndpointDto>,
    { status: 201 }
  );
}

export async function DELETE(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return Response.json(
      { success: false, message: "Missing endpoint id." } satisfies ActionResponse,
      { status: 400 }
    );
  }

  const existing = await db.mcpEndpoint.findFirst({
    where: { id, userId: session.user.id },
  });
  if (!existing) {
    return Response.json(
      { success: false, message: "MCP endpoint not found." } satisfies ActionResponse,
      { status: 404 }
    );
  }
  if (existing.isBuiltIn) {
    return Response.json(
      {
        success: false,
        message: "Built-in /api/mcp endpoint cannot be deleted.",
      } satisfies ActionResponse,
      { status: 400 }
    );
  }

  await db.mcpEndpoint.delete({ where: { id: existing.id } });

  return Response.json({
    success: true,
    message: "MCP endpoint deleted.",
    data: null,
  } satisfies ActionResponse<null>);
}
