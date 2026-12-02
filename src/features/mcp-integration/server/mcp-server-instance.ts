import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  executeSendTelegramMessage,
  sendTelegramInputSchema,
} from "./tools/telegram-tool";
import {
  appendGoogleSheetInputSchema,
  executeAppendGoogleSheetRow,
} from "./tools/sheets-tool";
import {
  executePostSlackAlert,
  postSlackAlertInputSchema,
} from "./tools/slack-tool";

export function createTriageMcpServer(): McpServer {
  const server = new McpServer({
    name: "triageflow-mcp-server",
    version: "1.1.0",
  });

  server.registerTool(
    "send_telegram_message",
    {
      title: "Send Telegram Message",
      description:
        "Formats a Markdown triage alert and dispatches it via Telegram Bot API (with dry-run fallback if credentials are omitted).",
      inputSchema: sendTelegramInputSchema.shape,
    },
    async (args) => {
      const result = await executeSendTelegramMessage(args);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    }
  );

  server.registerTool(
    "append_google_sheet_row",
    {
      title: "Append Google Sheet Row",
      description:
        "Appends a structured triage audit row to Google Sheets (with dry-run fallback if webhook URL is omitted).",
      inputSchema: appendGoogleSheetInputSchema.shape,
    },
    async (args) => {
      const result = await executeAppendGoogleSheetRow(args);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    }
  );

  server.registerTool(
    "post_slack_alert",
    {
      title: "Post Slack Alert",
      description:
        "Posts a Block Kit triage notification to Slack Incoming Webhooks (with dry-run fallback if webhook URL is omitted).",
      inputSchema: postSlackAlertInputSchema.shape,
    },
    async (args) => {
      const result = await executePostSlackAlert(args);
      return {
        content: [{ type: "text", text: JSON.stringify(result) }],
      };
    }
  );

  return server;
}
