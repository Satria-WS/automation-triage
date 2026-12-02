import { z } from "zod";

export const ingestWebhookPayloadSchema = z.object({
  sourceType: z
    .enum(["WEBHOOK", "EMAIL_FORWARD", "WEB_FORM", "SIMULATOR"])
    .default("WEBHOOK"),
  senderInfo: z.string().max(255).optional().nullable(),
  payload: z.unknown(),
});

export const simulateWebhookSchema = z.object({
  pipelineId: z.string().min(1).optional(),
  sourceType: z
    .enum(["WEBHOOK", "EMAIL_FORWARD", "WEB_FORM", "SIMULATOR"])
    .default("SIMULATOR"),
  senderInfo: z.string().max(255).optional(),
  payload: z.union([z.string().min(1), z.record(z.string(), z.unknown())]),
});

export const triageClassificationSchema = z.object({
  priority: z.enum(["CRITICAL", "HIGH", "MEDIUM", "LOW"]),
  category: z.enum([
    "BUG_REPORT",
    "BILLING",
    "SALES_LEAD",
    "FEATURE_REQUEST",
    "SPAM",
  ]),
  sentiment: z.enum(["NEGATIVE", "NEUTRAL", "POSITIVE"]),
  summary: z.string().min(1),
  suggestedAction: z.string().min(1),
});

export type IngestWebhookPayloadInput = z.infer<
  typeof ingestWebhookPayloadSchema
>;
export type SimulateWebhookInput = z.infer<typeof simulateWebhookSchema>;
