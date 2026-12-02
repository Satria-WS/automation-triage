import { PrismaClient } from "@prisma/client";
import { getBuiltInMcpUrl } from "../src/lib/app-url";

const prisma = new PrismaClient();

async function main() {
  const demoEmail = "demo@triageflow.ai";

  const user = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: "Demo Operator",
      email: demoEmail,
      emailVerified: true,
      passwordHash: "seeded-demo-account",
      role: "USER",
    },
  });

  const builtInUrl = getBuiltInMcpUrl();
  const internalSecret = process.env.MCP_INTERNAL_SECRET ?? "";

  const existingMcp = await prisma.mcpEndpoint.findFirst({
    where: { userId: user.id, isBuiltIn: true },
  });

  if (!existingMcp) {
    await prisma.mcpEndpoint.create({
      data: {
        userId: user.id,
        name: "Built-in TriageFlow MCP (/api/mcp)",
        transport: "http",
        serverUrl: builtInUrl,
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
  }

  const pipeline = await prisma.pipelineRule.upsert({
    where: { webhookSlug: "support-bug-triage" },
    update: {},
    create: {
      userId: user.id,
      name: "Customer Support & Bug Triage",
      webhookSlug: "support-bug-triage",
      webhookSecret: "whsec_triageflow_demo_secret",
      systemInstruction:
        "Classify incoming customer support, billing, and outage reports. Prioritize production outages and payment failures as CRITICAL or HIGH. Summarize in 2 concise sentences and provide a clear next engineering or support action.",
      routeTelegram: true,
      routeSlack: true,
      routeSheets: true,
      isActive: true,
    },
  });

  const eventCount = await prisma.triageEvent.count({
    where: { userId: user.id },
  });

  if (eventCount === 0) {
    await prisma.triageEvent.createMany({
      data: [
        {
          userId: user.id,
          pipelineId: pipeline.id,
          sourceType: "WEBHOOK",
          senderInfo: "status-monitor@acme.io",
          rawPayload: {
            service: "checkout-api",
            error: "502 Bad Gateway on /v2/payments/confirm",
            affectedRegion: "us-east-1",
            errorRate: "42%",
          },
          priority: "CRITICAL",
          category: "BUG_REPORT",
          sentiment: "NEGATIVE",
          summary:
            "Checkout API is returning 502 Bad Gateway errors on payment confirmation in us-east-1 with a 42% failure rate. Immediate incident response is required to prevent revenue loss.",
          suggestedAction:
            "Page the on-call payments engineer, inspect upstream gateway health in us-east-1, and roll back the latest checkout-api deployment if correlated.",
          mcpToolCalls: [
            {
              serverName: "Built-in TriageFlow MCP (/api/mcp)",
              toolName: "send_telegram_message",
              args: {
                priority: "CRITICAL",
                category: "BUG_REPORT",
                summary:
                  "Checkout API returning 502 Bad Gateway (42% error rate) in us-east-1.",
              },
              status: "SUCCESS",
              output: "Dry-run simulated Telegram alert dispatched.",
            },
            {
              serverName: "Built-in TriageFlow MCP (/api/mcp)",
              toolName: "append_google_sheet_row",
              args: {
                priority: "CRITICAL",
                category: "BUG_REPORT",
                source: "WEBHOOK",
              },
              status: "SUCCESS",
              output: "Dry-run simulated Google Sheet audit row appended.",
            },
          ],
          latencyMs: 842,
          status: "PROCESSED",
        },
        {
          userId: user.id,
          pipelineId: pipeline.id,
          sourceType: "WEB_FORM",
          senderInfo: "vp-eng@enterprise-co.com",
          rawPayload: {
            subject: "Annual Enterprise Plan & SSO Inquiry",
            seats: 250,
            message:
              "We need SAML SSO and SOC2 documentation for 250 seats this quarter.",
          },
          priority: "HIGH",
          category: "SALES_LEAD",
          sentiment: "POSITIVE",
          summary:
            "Enterprise prospect requesting SAML SSO and SOC2 documentation for a 250-seat annual plan this quarter. High-value expansion opportunity with clear buying intent.",
          suggestedAction:
            "Assign to Enterprise AE immediately and send the security compliance packet within 2 hours.",
          mcpToolCalls: [
            {
              serverName: "Built-in TriageFlow MCP (/api/mcp)",
              toolName: "post_slack_alert",
              args: {
                priority: "HIGH",
                category: "SALES_LEAD",
                summary:
                  "250-seat Enterprise inquiry requesting SAML SSO and SOC2 docs.",
              },
              status: "SUCCESS",
              output: "Dry-run simulated Slack Block Kit alert posted.",
            },
          ],
          latencyMs: 615,
          status: "PROCESSED",
        },
      ],
    });
  }

  console.log("Seeded TriageFlow AI demo user, built-in MCP endpoint, pipeline, and sample events.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
