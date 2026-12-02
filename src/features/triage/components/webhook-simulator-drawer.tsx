"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useSimulateWebhook } from "@/features/triage/hooks/use-simulate-webhook";
import { McpExecutionTrace } from "@/features/triage/components/mcp-execution-trace";
import { PriorityBadge } from "@/components/shared/priority-badge";
import type { TriageEventDto } from "@/features/triage/types/triage.types";

const SAMPLE_PAYLOADS = {
  outage: JSON.stringify(
    {
      service: "billing-gateway",
      error: "Stripe webhook signature verification failing on 100% of renewals",
      region: "eu-west-1",
      impactedCustomers: 340,
    },
    null,
    2
  ),
  sales: JSON.stringify(
    {
      company: "Northstar Logistics",
      seats: 120,
      message: "Looking for annual contract pricing and dedicated Slack support.",
    },
    null,
    2
  ),
};

export function WebhookSimulatorDrawer({
  pipelineOptions = [],
}: {
  pipelineOptions?: Array<{ id: string; name: string }>;
}) {
  const [open, setOpen] = useState(false);
  const [pipelineId, setPipelineId] = useState("");
  const [sourceType, setSourceType] = useState<
    "SIMULATOR" | "WEBHOOK" | "EMAIL_FORWARD" | "WEB_FORM"
  >("SIMULATOR");
  const [senderInfo, setSenderInfo] = useState("alerts@acme-prod.io");
  const [payloadText, setPayloadText] = useState(SAMPLE_PAYLOADS.outage);
  const [lastResult, setLastResult] = useState<TriageEventDto | null>(null);

  const simulateMutation = useSimulateWebhook();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      const res = await simulateMutation.mutateAsync({
        pipelineId: pipelineId || undefined,
        sourceType,
        senderInfo,
        payload: payloadText,
      });
      if (res.data) {
        setLastResult(res.data);
      }
    } catch {
      // The mutation's `onError` already surfaces the failure as a toast.
      // Catch here so the rejected promise doesn't become an unhandled
      // rejection in the browser.
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Play className="h-4 w-4" />
        Simulate Webhook
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-2xl"
          onClose={() => setOpen(false)}
        >
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              Live Webhook &amp; MCP Dispatch Simulator
            </DialogTitle>
            <DialogDescription>
              Send a test payload through Gemini classification and your built-in
              /api/mcp tools.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {pipelineOptions.length > 0 && (
                <div className="space-y-1.5">
                  <Label htmlFor="sim-pipeline">Target Pipeline</Label>
                  <Select
                    id="sim-pipeline"
                    value={pipelineId}
                    onChange={(e) => setPipelineId(e.target.value)}
                  >
                    <option value="">Default Active Pipeline</option>
                    {pipelineOptions.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </Select>
                </div>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="sim-source">Source Type</Label>
                <Select
                  id="sim-source"
                  value={sourceType}
                  onChange={(e) =>
                    setSourceType(
                      e.target.value as
                        | "SIMULATOR"
                        | "WEBHOOK"
                        | "EMAIL_FORWARD"
                        | "WEB_FORM"
                    )
                  }
                >
                  <option value="SIMULATOR">SIMULATOR</option>
                  <option value="WEBHOOK">WEBHOOK</option>
                  <option value="EMAIL_FORWARD">EMAIL_FORWARD</option>
                  <option value="WEB_FORM">WEB_FORM</option>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="sim-sender">Sender / Service</Label>
              <Input
                id="sim-sender"
                value={senderInfo}
                onChange={(e) => setSenderInfo(e.target.value)}
                placeholder="monitor@service.io"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="sim-payload">JSON or Text Payload</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPayloadText(SAMPLE_PAYLOADS.outage)}
                  >
                    Load Outage Preset
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setPayloadText(SAMPLE_PAYLOADS.sales)}
                  >
                    Load Sales Preset
                  </Button>
                </div>
              </div>
              <Textarea
                id="sim-payload"
                rows={6}
                className="font-mono text-xs"
                value={payloadText}
                onChange={(e) => setPayloadText(e.target.value)}
                required
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Close
              </Button>
              <Button type="submit" disabled={simulateMutation.isPending}>
                {simulateMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                Run Triage Pipeline
              </Button>
            </div>
          </form>

          {lastResult && (
            <div className="mt-5 space-y-3 border-t border-border pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Latest Dispatch Trace
                </span>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={lastResult.priority} />
                  <span className="text-xs text-muted-foreground">
                    {lastResult.latencyMs}ms
                  </span>
                </div>
              </div>
              <p className="text-xs text-foreground">{lastResult.summary}</p>
              <McpExecutionTrace toolCalls={lastResult.mcpToolCalls} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
