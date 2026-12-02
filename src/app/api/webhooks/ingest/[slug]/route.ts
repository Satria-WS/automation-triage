import { db } from "@/lib/db";
import { ingestWebhookPayloadSchema } from "@/features/triage/schemas/triage-schema";
import { runTriagePipeline } from "@/features/triage/services/run-triage-pipeline";
import type { ActionResponse } from "@/types/action-response";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
): Promise<Response> {
  const { slug } = await context.params;
  const secretHeader = request.headers.get("x-webhook-secret")?.trim();

  if (!secretHeader) {
    return Response.json(
      {
        success: false,
        message: "Missing x-webhook-secret header.",
      } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const pipeline = await db.pipelineRule.findUnique({
    where: { webhookSlug: slug },
  });

  if (!pipeline || !pipeline.isActive) {
    return Response.json(
      {
        success: false,
        message: "Active pipeline rule not found for this webhook slug.",
      } satisfies ActionResponse,
      { status: 404 }
    );
  }

  if (pipeline.webhookSecret !== secretHeader) {
    return Response.json(
      {
        success: false,
        message: "Invalid webhook secret.",
      } satisfies ActionResponse,
      { status: 403 }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return Response.json(
      {
        success: false,
        message: "Invalid JSON request body.",
      } satisfies ActionResponse,
      { status: 400 }
    );
  }

  const parsed = ingestWebhookPayloadSchema.safeParse(rawBody);
  const sourceType = parsed.success ? parsed.data.sourceType : "WEBHOOK";
  const senderInfo = parsed.success ? parsed.data.senderInfo : null;
  const payload = parsed.success ? parsed.data.payload : rawBody;

  const event = await runTriagePipeline({
    pipeline,
    sourceType,
    senderInfo,
    rawPayload: payload,
  });

  return Response.json(
    {
      success: event.status === "PROCESSED",
      message:
        event.status === "PROCESSED"
          ? "Webhook triaged and dispatched via MCP."
          : event.errorMessage ?? "Triage processing failed.",
      data: event,
    } satisfies ActionResponse<TriageEventDto>,
    { status: event.status === "PROCESSED" ? 200 : 500 }
  );
}
