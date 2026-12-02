import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { getServerSession } from "@/lib/auth";
import {
  createPipelineSchema,
  togglePipelineSchema,
} from "@/features/pipelines/schemas/pipeline-schema";
import type { ActionResponse } from "@/types/action-response";
import type { PipelineRuleDto } from "@/features/pipelines/types/pipeline.types";

function toPipelineDto(
  p: {
    id: string;
    userId: string;
    name: string;
    webhookSlug: string;
    webhookSecret: string;
    systemInstruction: string;
    routeTelegram: boolean;
    routeSlack: boolean;
    routeSheets: boolean;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    _count?: { events: number };
  }
): PipelineRuleDto {
  return {
    ...p,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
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

  const pipelines = await db.pipelineRule.findMany({
    where: { userId: session.user.id },
    include: { _count: { select: { events: true } } },
    orderBy: { createdAt: "desc" },
  });

  return Response.json({
    success: true,
    message: "Pipelines loaded.",
    data: pipelines.map(toPipelineDto),
  } satisfies ActionResponse<PipelineRuleDto[]>);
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
  const parsed = createPipelineSchema.safeParse(body);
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

  const existingSlug = await db.pipelineRule.findUnique({
    where: { webhookSlug: parsed.data.webhookSlug },
  });
  if (existingSlug) {
    return Response.json(
      {
        success: false,
        message: "That webhook slug is already in use.",
        errors: { webhookSlug: ["Slug already exists."] },
      } satisfies ActionResponse,
      { status: 409 }
    );
  }

  const created = await db.pipelineRule.create({
    data: {
      userId: session.user.id,
      name: parsed.data.name,
      webhookSlug: parsed.data.webhookSlug,
      webhookSecret: `whsec_${randomBytes(16).toString("hex")}`,
      systemInstruction: parsed.data.systemInstruction,
      routeTelegram: parsed.data.routeTelegram,
      routeSlack: parsed.data.routeSlack,
      routeSheets: parsed.data.routeSheets,
      isActive: true,
    },
    include: { _count: { select: { events: true } } },
  });

  return Response.json(
    {
      success: true,
      message: "Pipeline created.",
      data: toPipelineDto(created),
    } satisfies ActionResponse<PipelineRuleDto>,
    { status: 201 }
  );
}

export async function PATCH(request: Request): Promise<Response> {
  const session = await getServerSession();
  if (!session?.user) {
    return Response.json(
      { success: false, message: "Unauthorized." } satisfies ActionResponse,
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => null);
  const parsed = togglePipelineSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json(
      {
        success: false,
        message: "Invalid toggle request.",
        errors: parsed.error.flatten().fieldErrors,
      } satisfies ActionResponse,
      { status: 400 }
    );
  }

  const existing = await db.pipelineRule.findFirst({
    where: { id: parsed.data.id, userId: session.user.id },
  });
  if (!existing) {
    return Response.json(
      { success: false, message: "Pipeline not found." } satisfies ActionResponse,
      { status: 404 }
    );
  }

  const updated = await db.pipelineRule.update({
    where: { id: existing.id },
    data: { [parsed.data.field]: parsed.data.value },
    include: { _count: { select: { events: true } } },
  });

  return Response.json({
    success: true,
    message: "Pipeline updated.",
    data: toPipelineDto(updated),
  } satisfies ActionResponse<PipelineRuleDto>);
}
