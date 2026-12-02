import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { runTriagePipeline } from "@/features/triage/services/run-triage-pipeline";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";
import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ eventId: string }> }
): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const { eventId } = await context.params;
  const event = await db.triageEvent.findFirst({
    where: { id: eventId, userId: session.user.id },
    include: { pipeline: { select: { name: true } } },
  });

  if (!event) {
    return Response.json(
      { success: false, message: "Triage event not found." } satisfies ActionResponse,
      { status: 404 }
    );
  }

  return Response.json({
    success: true,
    message: "Triage event loaded.",
    data: {
      id: event.id,
      userId: event.userId,
      pipelineId: event.pipelineId,
      pipelineName: event.pipeline.name,
      sourceType: event.sourceType,
      senderInfo: event.senderInfo,
      rawPayload: event.rawPayload,
      priority: event.priority,
      category: event.category,
      sentiment: event.sentiment,
      summary: event.summary,
      suggestedAction: event.suggestedAction,
      mcpToolCalls:
        (event.mcpToolCalls as unknown as McpToolExecutionLog[]) ?? [],
      latencyMs: event.latencyMs,
      status: event.status,
      errorMessage: event.errorMessage,
      createdAt: event.createdAt.toISOString(),
    },
  } satisfies ActionResponse<TriageEventDto>);
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ eventId: string }> }
): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const { eventId } = await context.params;
  const existing = await db.triageEvent.findFirst({
    where: { id: eventId, userId: session.user.id },
    include: { pipeline: true },
  });

  if (!existing) {
    return Response.json(
      { success: false, message: "Triage event not found." } satisfies ActionResponse,
      { status: 404 }
    );
  }

  const retried = await runTriagePipeline({
    pipeline: existing.pipeline,
    sourceType: existing.sourceType,
    senderInfo: existing.senderInfo,
    rawPayload: existing.rawPayload,
  });

  return Response.json({
    success: retried.status === "PROCESSED",
    message:
      retried.status === "PROCESSED"
        ? "Event retried successfully."
        : retried.errorMessage ?? "Retry failed.",
    data: retried,
  } satisfies ActionResponse<TriageEventDto>);
}
