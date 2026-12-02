"use client";

import { CheckCircle2, Terminal, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatJsonPretty } from "@/lib/utils";
import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";

export function McpExecutionTrace({
  toolCalls,
}: {
  toolCalls: McpToolExecutionLog[];
}) {
  if (!toolCalls || toolCalls.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-background/60 p-3 text-xs text-muted-foreground">
        No MCP tools were invoked for this event.
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {toolCalls.map((call, idx) => (
        <div
          key={`${call.toolName}-${idx}`}
          className="rounded-lg border border-border bg-background/80 p-3 text-xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-mono font-semibold">
              <Terminal className="h-3.5 w-3.5 text-primary" />
              <span>{call.toolName}</span>
              <span className="text-muted-foreground font-normal">
                ({call.serverName})
              </span>
            </div>
            <Badge
              variant={call.status === "SUCCESS" ? "success" : "destructive"}
            >
              {call.status === "SUCCESS" ? (
                <CheckCircle2 className="mr-1 h-3 w-3" />
              ) : (
                <XCircle className="mr-1 h-3 w-3" />
              )}
              {call.status}
            </Badge>
          </div>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            <div>
              <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                Arguments
              </p>
              <pre className="max-h-32 overflow-auto rounded bg-muted/60 p-2 font-mono text-[11px]">
                {formatJsonPretty(call.args)}
              </pre>
            </div>
            <div>
              <p className="mb-1 text-[11px] font-medium text-muted-foreground">
                Output
              </p>
              <pre className="max-h-32 overflow-auto rounded bg-muted/60 p-2 font-mono text-[11px] whitespace-pre-wrap">
                {call.output}
              </pre>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
