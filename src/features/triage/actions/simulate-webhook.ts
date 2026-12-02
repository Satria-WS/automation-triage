"use server";

import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { simulateWebhookSchema } from "@/features/triage/schemas/triage-schema";
import { runTriagePipeline } from "@/features/triage/services/run-triage-pipeline";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

export async function simulateWebhookAction(
  input: unknown
): Promise<ActionResponse<TriageEventDto>> {
  const session = await getServerSession();
  if (!session?.user) {
    return { success: false, message: "Unauthorized." };
  }

  const parsed = simulateWebhookSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid simulation payload.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const pipeline = parsed.data.pipelineId
    ? await db.pipelineRule.findFirst({
        where: { id: parsed.data.pipelineId, userId: session.user.id },
      })
    : await db.pipelineRule.findFirst({
        where: { userId: session.user.id, isActive: true },
        orderBy: { createdAt: "asc" },
      });

  if (!pipeline) {
    return {
      success: false,
      message: "No active pipeline found. Create a pipeline first.",
    };
  }

  let normalizedPayload: unknown = parsed.data.payload;
  if (typeof parsed.data.payload === "string") {
    try {
      normalizedPayload = JSON.parse(parsed.data.payload);
    } catch {
      normalizedPayload = { rawText: parsed.data.payload };
    }
  }

  const event = await runTriagePipeline({
    pipeline,
    sourceType: parsed.data.sourceType,
    senderInfo: parsed.data.senderInfo ?? "simulator@triageflow.ai",
    rawPayload: normalizedPayload,
  });

  return {
    success: event.status === "PROCESSED",
    message:
      event.status === "PROCESSED"
        ? "Simulated webhook triaged & dispatched via MCP."
        : event.errorMessage ?? "Simulation failed.",
    data: event,
  };
}
