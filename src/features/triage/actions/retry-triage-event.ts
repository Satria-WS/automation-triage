"use server";

import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import { runTriagePipeline } from "@/features/triage/services/run-triage-pipeline";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

export async function retryTriageEventAction(
  eventId: string
): Promise<ActionResponse<TriageEventDto>> {
  const session = await getServerSession();
  if (!session?.user) {
    return { success: false, message: "Unauthorized." };
  }

  const existing = await db.triageEvent.findFirst({
    where: { id: eventId, userId: session.user.id },
    include: { pipeline: true },
  });

  if (!existing) {
    return { success: false, message: "Triage event not found." };
  }

  const retried = await runTriagePipeline({
    pipeline: existing.pipeline,
    sourceType: existing.sourceType,
    senderInfo: existing.senderInfo,
    rawPayload: existing.rawPayload,
  });

  return {
    success: retried.status === "PROCESSED",
    message:
      retried.status === "PROCESSED"
        ? "Event retried successfully."
        : retried.errorMessage ?? "Retry failed.",
    data: retried,
  };
}
