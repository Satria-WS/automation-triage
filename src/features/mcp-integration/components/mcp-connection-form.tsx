"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useRegisterMcpServer } from "@/features/mcp-integration/hooks/use-register-mcp-server";

export function McpConnectionForm() {
  const [name, setName] = useState("");
  const [transport, setTransport] = useState<"http" | "sse">("http");
  const [serverUrl, setServerUrl] = useState("");
  const [authHeader, setAuthHeader] = useState("");
  const [toolsText, setToolsText] = useState(
    "send_telegram_message, append_google_sheet_row, post_slack_alert"
  );

  const registerMutation = useRegisterMcpServer();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const enabledTools = toolsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await registerMutation.mutateAsync({
        name,
        transport,
        serverUrl,
        authHeader,
        enabledTools,
      });

      setName("");
      setServerUrl("");
      setAuthHeader("");
    } catch {
      // `onError` already shows a toast; keep the entered values for a retry.
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Register External MCP Server</CardTitle>
        <CardDescription>
          Connect any Vercel-compatible Streamable HTTP or SSE MCP server.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="mcp-name">Server Name</Label>
              <Input
                id="mcp-name"
                required
                placeholder="External Ops MCP"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mcp-transport">Transport (Vercel Safe)</Label>
              <Select
                id="mcp-transport"
                value={transport}
                onChange={(e) =>
                  setTransport(e.target.value === "sse" ? "sse" : "http")
                }
              >
                <option value="http">Streamable HTTP (http)</option>
                <option value="sse">Server-Sent Events (sse)</option>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mcp-url">Server URL</Label>
            <Input
              id="mcp-url"
              type="url"
              required
              placeholder="https://mcp.example.com/api/mcp"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mcp-auth">Authorization Header (Optional)</Label>
            <Input
              id="mcp-auth"
              type="password"
              placeholder="Bearer your-secret-token"
              value={authHeader}
              onChange={(e) => setAuthHeader(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="mcp-tools">Allowed Tools (Comma-separated)</Label>
            <Input
              id="mcp-tools"
              value={toolsText}
              onChange={(e) => setToolsText(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            Register MCP Endpoint
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
