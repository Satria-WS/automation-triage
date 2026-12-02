import { z } from "zod";

export const registerMcpServerSchema = z.object({
  name: z.string().min(2, "Server name is required.").max(80),
  transport: z.enum(["http", "sse"]).default("http"),
  serverUrl: z.string().url("Please enter a valid HTTP/HTTPS MCP server URL."),
  authHeader: z.string().max(500).optional().or(z.literal("")),
  enabledTools: z
    .array(z.string().min(1))
    .min(1, "Select or specify at least one tool.")
    .default([
      "send_telegram_message",
      "append_google_sheet_row",
      "post_slack_alert",
    ]),
});

export const testMcpConnectionSchema = z.object({
  endpointId: z.string().min(1).optional(),
  transport: z.enum(["http", "sse"]).default("http"),
  serverUrl: z.string().url("Valid MCP server URL is required."),
  authHeader: z.string().optional().nullable(),
});

export type RegisterMcpServerInput = z.infer<typeof registerMcpServerSchema>;
export type TestMcpConnectionInput = z.infer<typeof testMcpConnectionSchema>;
