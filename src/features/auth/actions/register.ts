"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getBuiltInMcpUrl } from "@/lib/app-url";
import { registerSchema } from "@/features/auth/schemas/auth-schema";
import type { ActionResponse } from "@/types/action-response";
import type { AuthUser } from "@/features/auth/types/auth.types";

export async function registerAction(
  input: unknown
): Promise<ActionResponse<AuthUser>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed.",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const reqHeaders = await headers();
    const res = await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: reqHeaders,
    });

    if (!res?.user) {
      return {
        success: false,
        message: "Unable to create account.",
      };
    }

    const internalSecret = process.env.MCP_INTERNAL_SECRET ?? "";
    await db.mcpEndpoint.create({
      data: {
        userId: res.user.id,
        name: "Built-in TriageFlow MCP (/api/mcp)",
        transport: "http",
        serverUrl: getBuiltInMcpUrl(),
        authHeader: internalSecret ? `Bearer ${internalSecret}` : null,
        enabledTools: [
          "send_telegram_message",
          "append_google_sheet_row",
          "post_slack_alert",
        ],
        isBuiltIn: true,
        isActive: true,
      },
    });

    const slugSuffix = randomBytes(3).toString("hex");
    const secret = `whsec_${randomBytes(16).toString("hex")}`;
    await db.pipelineRule.create({
      data: {
        userId: res.user.id,
        name: "Default Support & Incident Triage",
        webhookSlug: `triage-${slugSuffix}`,
        webhookSecret: secret,
        systemInstruction:
          "Classify incoming support tickets, webhook alerts, and form submissions. Flag production outages or billing failures as CRITICAL or HIGH. Provide a concise 2-sentence summary and a clear next action.",
        routeTelegram: true,
        routeSlack: false,
        routeSheets: true,
        isActive: true,
      },
    });

    return {
      success: true,
      message: "Account created successfully.",
      data: {
        id: res.user.id,
        name: res.user.name,
        email: res.user.email,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed.";
    return {
      success: false,
      message,
    };
  }
}
