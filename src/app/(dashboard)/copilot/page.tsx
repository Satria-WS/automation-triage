import { TriageCopilotChat } from "@/features/mcp-integration/components/triage-copilot-chat";

export default function CopilotPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Triage Copilot</h1>
        <p className="text-sm text-muted-foreground">
          Interactive Gemini assistant connected to your active MCP tools via{" "}
          <code className="font-mono">useChat</code> &amp; Server-Sent Events.
        </p>
      </div>
      <TriageCopilotChat />
    </div>
  );
}
