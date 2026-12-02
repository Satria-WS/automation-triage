import { z } from "zod";

export const createPipelineSchema = z.object({
  name: z.string().min(2, "Pipeline name is required.").max(80),
  webhookSlug: z
    .string()
    .min(3, "Slug must be at least 3 characters.")
    .max(50)
    .regex(
      /^[a-z0-9-]+$/,
      "Slug must contain only lowercase letters, numbers, and hyphens."
    ),
  systemInstruction: z
    .string()
    .min(10, "System instruction must be at least 10 characters.")
    .max(2000),
  routeTelegram: z.boolean().default(true),
  routeSlack: z.boolean().default(false),
  routeSheets: z.boolean().default(true),
});

export const togglePipelineSchema = z.object({
  id: z.string().min(1),
  field: z.enum(["isActive", "routeTelegram", "routeSlack", "routeSheets"]),
  value: z.boolean(),
});

export type CreatePipelineInput = z.infer<typeof createPipelineSchema>;
export type TogglePipelineInput = z.infer<typeof togglePipelineSchema>;
