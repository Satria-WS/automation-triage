"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Plug, Server, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CopyWebhookUrl } from "@/components/shared/copy-webhook-url";
import { useMcpServersQuery } from "@/features/mcp-integration/hooks/use-mcp-servers-query";
import { useDeleteMcpServer } from "@/features/mcp-integration/hooks/use-register-mcp-server";
import { useTestMcpConnection } from "@/features/mcp-integration/hooks/use-test-mcp-connection";
import type { DiscoveredMcpTool } from "@/features/mcp-integration/types/mcp.types";

export function McpServerList() {
  const { data: servers = [], isLoading } = useMcpServersQuery();
  const deleteMutation = useDeleteMcpServer();
  const testMutation = useTestMcpConnection();
  const [discoveredMap, setDiscoveredMap] = useState<
    Record<string, DiscoveredMcpTool[]>
  >({});

  async function handleTest(endpoint: {
    id: string;
    transport: string;
    serverUrl: string;
  }) {
    try {
      const res = await testMutation.mutateAsync({
        endpointId: endpoint.id,
        transport: endpoint.transport === "sse" ? "sse" : "http",
        serverUrl: endpoint.serverUrl,
      });
      if (res.data) {
        setDiscoveredMap((prev) => ({ ...prev, [endpoint.id]: res.data ?? [] }));
      }
    } catch {
      // `onError` already shows a toast with the handshake failure.
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
        Loading MCP server endpoints...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {servers.map((server) => {
        const discovered = discoveredMap[server.id];
        return (
          <Card key={server.id}>
            <CardHeader className="flex flex-row items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Server className="h-4 w-4 text-primary" />
                  <CardTitle className="text-base">{server.name}</CardTitle>
                  {server.isBuiltIn && (
                    <Badge variant="default">Built-In</Badge>
                  )}
                  <Badge variant="outline">
                    {server.transport.toUpperCase()}
                  </Badge>
                  <Badge variant={server.isActive ? "success" : "secondary"}>
                    {server.isActive ? "ACTIVE" : "DISABLED"}
                  </Badge>
                </div>
                <CardDescription className="mt-1">
                  Allowed tools: {server.enabledTools.join(", ")}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={testMutation.isPending}
                  onClick={() => handleTest(server)}
                >
                  {testMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Plug className="h-3.5 w-3.5" />
                  )}
                  Test Handshake
                </Button>
                {!server.isBuiltIn && (
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={deleteMutation.isPending}
                    onClick={() => deleteMutation.mutate(server.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-red-400" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <CopyWebhookUrl url={server.serverUrl} label="Copy URL" />
              {discovered && (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3">
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Discovered {discovered.length} Live MCP Tool(s)
                  </p>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {discovered.map((t) => (
                      <div
                        key={t.name}
                        className="rounded border border-border bg-background/80 p-2 text-xs"
                      >
                        <div className="font-mono font-semibold">{t.name}</div>
                        {t.description && (
                          <p className="mt-1 line-clamp-2 text-[11px] text-muted-foreground">
                            {t.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
