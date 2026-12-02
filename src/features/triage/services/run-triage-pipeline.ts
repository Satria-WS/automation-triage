import "server-only";

import type { PipelineRule } from "@prisma/client";
import { db } from "@/lib/db";
import { classifyPayload } from "@/features/triage/services/classify-payload";
import { executeMcpDispatch } from "@/features/triage/services/execute-mcp-dispatch";
import type { TriageEventDto } from "@/features/triage/types/triage.types";
import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";

export async function runTriagePipeline(params: {
  pipeline: PipelineRule;
  sourceType: string;
  senderInfo?: string | null;
  rawPayload: unknown;
}): Promise<TriageEventDto> {
  const startedAt = Date.now();
  const { pipeline, sourceType, senderInfo, rawPayload } = params;

  const activeEndpoints = await db.mcpEndpoint.findMany({
    where: { userId: pipeline.userId, isActive: true },
  });

  try {
    const classification = await classifyPayload({
      systemInstruction: pipeline.systemInstruction,
      sourceType,
      senderInfo,
      rawPayload,
    });

    const mcpToolCalls = await executeMcpDispatch({
      classification,
      sourceType,
      senderInfo,
      routeTelegram: pipeline.routeTelegram,
      routeSlack: pipeline.routeSlack,
      routeSheets: pipeline.routeSheets,
      endpoints: activeEndpoints,
    });

    const latencyMs = Date.now() - startedAt;

    const created = await db.triageEvent.create({
      data: {
        userId: pipeline.userId,
        pipelineId: pipeline.id,
        sourceType,
        senderInfo: senderInfo ?? null,
        rawPayload: rawPayload as object,
        priority: classification.priority,
        category: classification.category,
        sentiment: classification.sentiment,
        summary: classification.summary,
        suggestedAction: classification.suggestedAction,
        mcpToolCalls: mcpToolCalls as unknown as object[],
        latencyMs,
        status: "PROCESSED",
      },
      include: { pipeline: { select: { name: true } } },
    });

    return {
      id: created.id,
      userId: created.userId,
      pipelineId: created.pipelineId,
      pipelineName: created.pipeline.name,
      sourceType: created.sourceType,
      senderInfo: created.senderInfo,
      rawPayload: created.rawPayload,
      priority: created.priority,
      category: created.category,
      sentiment: created.sentiment,
      summary: created.summary,
      suggestedAction: created.suggestedAction,
      mcpToolCalls: (created.mcpToolCalls as unknown as McpToolExecutionLog[]) ?? [],
      latencyMs: created.latencyMs,
      status: created.status,
      errorMessage: created.errorMessage,
      createdAt: created.createdAt.toISOString(),
    };
  } catch (error) {
    const latencyMs = Date.now() - startedAt;
    const errorMessage =
      error instanceof Error ? error.message : "Triage pipeline failed.";

    const failed = await db.triageEvent.create({
      data: {
        userId: pipeline.userId,
        pipelineId: pipeline.id,
        sourceType,
        senderInfo: senderInfo ?? null,
        rawPayload: rawPayload as object,
        priority: "MEDIUM",
        category: "BUG_REPORT",
        sentiment: "NEUTRAL",
        summary: "Triage classification or MCP dispatch failed.",
        suggestedAction: "Inspect error details and retry the event.",
        mcpToolCalls: [],
        latencyMs,
        status: "FAILED",
        errorMessage,
      },
      include: { pipeline: { select: { name: true } } },
    });

    return {
      id: failed.id,
      userId: failed.userId,
      pipelineId: failed.pipelineId,
      pipelineName: failed.pipeline.name,
      sourceType: failed.sourceType,
      senderInfo: failed.senderInfo,
      rawPayload: failed.rawPayload,
      priority: failed.priority,
      category: failed.category,
      sentiment: failed.sentiment,
      summary: failed.summary,
      suggestedAction: failed.suggestedAction,
      mcpToolCalls: [],
      latencyMs: failed.latencyMs,
      status: failed.status,
      errorMessage: failed.errorMessage,
      createdAt: failed.createdAt.toISOString(),
    };
  }
}
