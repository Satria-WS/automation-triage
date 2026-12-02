import { z } from "zod";

export const appendGoogleSheetInputSchema = z.object({
  timestamp: z.string().describe("ISO-8601 timestamp of the triage event."),
  source: z.string().describe("Event source type (WEBHOOK, EMAIL_FORWARD, etc.)."),
  priority: z.string().describe("Triage priority (CRITICAL, HIGH, MEDIUM, LOW)."),
  category: z.string().describe("Triage category."),
  sentiment: z.string().describe("Detected sentiment (NEGATIVE, NEUTRAL, POSITIVE)."),
  summary: z.string().describe("Concise event summary."),
  suggestedAction: z.string().describe("Recommended next action."),
});

export type AppendGoogleSheetInput = z.infer<typeof appendGoogleSheetInputSchema>;

export async function executeAppendGoogleSheetRow(
  input: AppendGoogleSheetInput
): Promise<{ dryRun: boolean; message: string }> {
  const parsed = appendGoogleSheetInputSchema.parse(input);
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    return {
      dryRun: true,
      message: `Dry-run simulated Google Sheet audit row appended (${parsed.priority} / ${parsed.category}). Configure GOOGLE_SHEETS_WEBHOOK_URL for live sheet writes.`,
    };
  }

  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(parsed),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(
      `Google Sheets webhook error (${response.status}): ${errText}`
    );
  }

  return {
    dryRun: false,
    message: `Appended ${parsed.priority} ${parsed.category} audit row to Google Sheets.`,
  };
}
