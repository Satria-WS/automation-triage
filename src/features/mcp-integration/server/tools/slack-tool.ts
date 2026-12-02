import { z } from "zod";

export const postSlackAlertInputSchema = z.object({
  priority: z.string().describe("Triage priority (CRITICAL, HIGH, MEDIUM, LOW)."),
  category: z.string().describe("Triage category."),
  summary: z.string().describe("Concise event summary."),
  suggestedAction: z.string().describe("Recommended next action."),
});

export type PostSlackAlertInput = z.infer<typeof postSlackAlertInputSchema>;

export async function executePostSlackAlert(
  input: PostSlackAlertInput
): Promise<{ dryRun: boolean; message: string }> {
  const parsed = postSlackAlertInputSchema.parse(input);
  const slackWebhookUrl = process.env.SLACK_WEBHOOK_URL?.trim();

  if (!slackWebhookUrl) {
    return {
      dryRun: true,
      message: `Dry-run simulated Slack Block Kit alert (${parsed.priority}/${parsed.category}). Configure SLACK_WEBHOOK_URL for live channel delivery.`,
    };
  }

  const payload = {
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `[${parsed.priority}] ${parsed.category}`,
        },
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Summary:*\n${parsed.summary}\n\n*Suggested Action:*\n${parsed.suggestedAction}`,
        },
      },
    ],
  };

  const response = await fetch(slackWebhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Slack webhook error (${response.status}): ${errText}`);
  }

  return {
    dryRun: false,
    message: `Slack Block Kit alert posted for ${parsed.priority} ${parsed.category}.`,
  };
}
