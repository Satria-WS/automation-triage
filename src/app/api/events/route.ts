import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import type { ActionResponse } from "@/types/action-response";
import type {
  TriageEventDto,
  TriageStatsDto,
} from "@/features/triage/types/triage.types";
import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";

export async function GET(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const priority = searchParams.get("priority")?.trim();
  const status = searchParams.get("status")?.trim();
  const pipelineId = searchParams.get("pipelineId")?.trim();
  const search = searchParams.get("search")?.trim();
  const mode = searchParams.get("mode")?.trim();

  if (mode === "stats") {
    const allEvents = await db.triageEvent.findMany({
      where: { userId: session.user.id },
      select: { priority: true, status: true, latencyMs: true },
    });

    const totalEvents = allEvents.length;
    const criticalCount = allEvents.filter((e) => e.priority === "CRITICAL").length;
    const highCount = allEvents.filter((e) => e.priority === "HIGH").length;
    const mediumCount = allEvents.filter((e) => e.priority === "MEDIUM").length;
    const lowCount = allEvents.filter((e) => e.priority === "LOW").length;
    const failedCount = allEvents.filter((e) => e.status === "FAILED").length;
    const avgLatencyMs =
      totalEvents > 0
        ? Math.round(
            allEvents.reduce((acc, e) => acc + e.latencyMs, 0) / totalEvents
          )
        : 0;

    return Response.json({
      success: true,
      message: "Triage stats loaded.",
      data: {
        totalEvents,
        criticalCount,
        highCount,
        mediumCount,
        lowCount,
        failedCount,
        avgLatencyMs,
      },
    } satisfies ActionResponse<TriageStatsDto>);
  }

  const events = await db.triageEvent.findMany({
    where: {
      userId: session.user.id,
      ...(priority && priority !== "ALL" ? { priority } : {}),
      ...(status && status !== "ALL" ? { status } : {}),
      ...(pipelineId && pipelineId !== "ALL" ? { pipelineId } : {}),
      ...(search
        ? {
            OR: [
              { summary: { contains: search, mode: "insensitive" } },
              { category: { contains: search, mode: "insensitive" } },
              { senderInfo: { contains: search, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: { pipeline: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const dtoList: TriageEventDto[] = events.map((e) => ({
    id: e.id,
    userId: e.userId,
    pipelineId: e.pipelineId,
    pipelineName: e.pipeline.name,
    sourceType: e.sourceType,
    senderInfo: e.senderInfo,
    rawPayload: e.rawPayload,
    priority: e.priority,
    category: e.category,
    sentiment: e.sentiment,
    summary: e.summary,
    suggestedAction: e.suggestedAction,
    mcpToolCalls: (e.mcpToolCalls as unknown as McpToolExecutionLog[]) ?? [],
    latencyMs: e.latencyMs,
    status: e.status,
    errorMessage: e.errorMessage,
    createdAt: e.createdAt.toISOString(),
  }));

  return Response.json({
    success: true,
    message: "Triage events loaded.",
    data: dtoList,
  } satisfies ActionResponse<TriageEventDto[]>);
}
