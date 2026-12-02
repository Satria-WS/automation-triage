import { McpConnectionForm } from "@/features/mcp-integration/components/mcp-connection-form";
import { McpServerList } from "@/features/mcp-integration/components/mcp-server-list";

export default function McpServersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">MCP Servers</h1>
        <p className="text-sm text-muted-foreground">
          Configure and handshake-test your built-in{" "}
          <code className="font-mono">/api/mcp</code> Streamable HTTP server
          and external HTTP/SSE MCP endpoints.
        </p>
      </div>

      <McpServerList />
      <McpConnectionForm />
    </div>
  );
}
