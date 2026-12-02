"use client";

import { KeyRound, Webhook } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { CopyWebhookUrl } from "@/components/shared/copy-webhook-url";
import { useTogglePipeline } from "@/features/pipelines/hooks/use-toggle-pipeline";
import type { PipelineRuleDto } from "@/features/pipelines/types/pipeline.types";

export function PipelineCard({
  pipeline,
  baseUrl,
}: {
  pipeline: PipelineRuleDto;
  baseUrl: string;
}) {
  const toggleMutation = useTogglePipeline();
  const webhookUrl = `${baseUrl}/api/webhooks/ingest/${pipeline.webhookSlug}`;

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Webhook className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">{pipeline.name}</CardTitle>
            <Badge variant={pipeline.isActive ? "success" : "secondary"}>
              {pipeline.isActive ? "ACTIVE" : "PAUSED"}
            </Badge>
          </div>
          <CardDescription className="mt-1">
            {pipeline._count?.events ?? 0} triaged event(s)
          </CardDescription>
        </div>
        <Switch
          checked={pipeline.isActive}
          onCheckedChange={(val) =>
            toggleMutation.mutate({
              id: pipeline.id,
              field: "isActive",
              value: val,
            })
          }
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Public Webhook Ingest URL
          </p>
          <CopyWebhookUrl url={webhookUrl} />
        </div>

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <KeyRound className="h-3.5 w-3.5" />
            x-webhook-secret Header
          </p>
          <CopyWebhookUrl url={pipeline.webhookSecret} label="Copy Secret" />
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Gemini Classification Instruction
          </p>
          <p className="rounded-md border border-border bg-background/60 p-2.5 text-xs text-muted-foreground">
            {pipeline.systemInstruction}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 border-t border-border pt-3">
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span className="text-xs font-medium">Telegram</span>
            <Switch
              checked={pipeline.routeTelegram}
              onCheckedChange={(val) =>
                toggleMutation.mutate({
                  id: pipeline.id,
                  field: "routeTelegram",
                  value: val,
                })
              }
            />
          </div>
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span className="text-xs font-medium">Slack</span>
            <Switch
              checked={pipeline.routeSlack}
              onCheckedChange={(val) =>
                toggleMutation.mutate({
                  id: pipeline.id,
                  field: "routeSlack",
                  value: val,
                })
              }
            />
          </div>
          <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
            <span className="text-xs font-medium">Sheets</span>
            <Switch
              checked={pipeline.routeSheets}
              onCheckedChange={(val) =>
                toggleMutation.mutate({
                  id: pipeline.id,
                  field: "routeSheets",
                  value: val,
                })
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
