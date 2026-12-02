import { z } from "zod";

export const sendTelegramInputSchema = z.object({
  chatId: z.string().optional().describe("Optional Telegram chat ID override."),
  priority: z.string().describe("Triage priority (CRITICAL, HIGH, MEDIUM, LOW)."),
  category: z.string().describe("Triage category (e.g. BUG_REPORT, BILLING)."),
  summary: z.string().describe("Concise 2-sentence summary of the event."),
  suggestedAction: z.string().describe("Recommended next action for the team."),
});

export type SendTelegramInput = z.infer<typeof sendTelegramInputSchema>;

export async function executeSendTelegramMessage(
  input: SendTelegramInput
): Promise<{ dryRun: boolean; message: string }> {
  const parsed = sendTelegramInputSchema.parse(input);
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const targetChatId = parsed.chatId?.trim() || process.env.TELEGRAM_CHAT_ID?.trim();

  const formattedText = [
    `*[${parsed.priority}] ${parsed.category}*`,
    "",
    `*Summary:* ${parsed.summary}`,
    `*Action:* ${parsed.suggestedAction}`,
  ].join("\n");

  if (!botToken || !targetChatId) {
    return {
      dryRun: true,
      message: `Dry-run simulated Telegram alert (${parsed.priority}/${parsed.category}). Configure TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID for live delivery.`,
    };
  }

  const response = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: targetChatId,
        text: formattedText,
        parse_mode: "Markdown",
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Telegram API error (${response.status}): ${errText}`);
  }

  return {
    dryRun: false,
    message: `Telegram alert dispatched to chat ${targetChatId}.`,
  };
}
