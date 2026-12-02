"use client";

import { Fragment, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Search,
  Activity,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EmptyState } from "@/components/shared/empty-state";
import { PriorityBadge } from "@/components/shared/priority-badge";
import { McpExecutionTrace } from "@/features/triage/components/mcp-execution-trace";
import { useTriageEventsQuery } from "@/features/triage/hooks/use-triage-events-query";
import { useRetryEvent } from "@/features/triage/hooks/use-retry-event";
import { formatLatency, formatRelativeTime } from "@/lib/utils";

export function TriageFeedTable() {
  const [priority, setPriority] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: events = [], isLoading } = useTriageEventsQuery({
    priority,
    status,
    search,
  });
  const retryMutation = useRetryEvent();

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search summaries, categories, senders..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-2">
          <Select
            aria-label="Filter by priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-36"
          >
            <option value="ALL">All Priorities</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </Select>
          <Select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-36"
          >
            <option value="ALL">All Statuses</option>
            <option value="PROCESSED">PROCESSED</option>
            <option value="FAILED">FAILED</option>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading live triage feed...
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No triage events yet"
          description="Use the Webhook Simulator or send a POST request to your pipeline webhook URL to see Gemini + MCP triage in action."
        />
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8" />
                <TableHead>Priority</TableHead>
                <TableHead>Category &amp; Summary</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>MCP Tools</TableHead>
                <TableHead>Latency</TableHead>
                <TableHead>Time</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.map((event) => {
                const isExpanded = expandedId === event.id;
                return (
                  <Fragment key={event.id}>
                    <TableRow
                      className="cursor-pointer"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : event.id)
                      }
                    >
                      <TableCell>
                        {isExpanded ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell>
                        <PriorityBadge priority={event.priority} />
                      </TableCell>
                      <TableCell className="max-w-md">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-muted-foreground">
                            {event.category}
                          </span>
                          <Badge
                            variant={
                              event.status === "PROCESSED"
                                ? "success"
                                : "destructive"
                            }
                          >
                            {event.status}
                          </Badge>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-foreground">
                          {event.summary}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        <div>{event.sourceType}</div>
                        {event.senderInfo && (
                          <div className="truncate max-w-[140px]">
                            {event.senderInfo}
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {event.mcpToolCalls.length} tool(s)
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        {formatLatency(event.latencyMs)}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {formatRelativeTime(event.createdAt)}
                      </TableCell>
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={retryMutation.isPending}
                          onClick={() => retryMutation.mutate(event.id)}
                          title="Retry triage & MCP dispatch"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                        </Button>
                      </TableCell>
                    </TableRow>
                    {isExpanded && (
                      <TableRow>
                        <TableCell colSpan={8} className="bg-muted/20 p-4">
                          <div className="space-y-3">
                            <div className="grid gap-3 md:grid-cols-2">
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground">
                                  Suggested Action
                                </p>
                                <p className="mt-1 text-xs">
                                  {event.suggestedAction}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-muted-foreground">
                                  Pipeline &amp; Sentiment
                                </p>
                                <p className="mt-1 text-xs">
                                  {event.pipelineName ?? event.pipelineId} •{" "}
                                  {event.sentiment}
                                </p>
                              </div>
                            </div>
                            {event.errorMessage && (
                              <div className="rounded-md border border-red-500/30 bg-red-500/10 p-2 text-xs text-red-400">
                                {event.errorMessage}
                              </div>
                            )}
                            <div>
                              <p className="mb-2 text-xs font-semibold text-muted-foreground">
                                MCP Tool Execution Trace
                              </p>
                              <McpExecutionTrace
                                toolCalls={event.mcpToolCalls}
                              />
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
