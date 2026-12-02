"use client";

import { Webhook } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { CreatePipelineModal } from "@/features/pipelines/components/create-pipeline-modal";
import { PipelineCard } from "@/features/pipelines/components/pipeline-card";
import { usePipelinesQuery } from "@/features/pipelines/hooks/use-pipelines-query";

export default function PipelinesPage() {
  const { data: pipelines = [], isLoading } = usePipelinesQuery();
  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Triage Pipelines
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage webhook ingest slugs, verification secrets, and MCP channel
            routing toggles.
          </p>
        </div>
        <CreatePipelineModal />
      </div>

      {isLoading ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          Loading pipelines...
        </div>
      ) : pipelines.length === 0 ? (
        <EmptyState
          icon={Webhook}
          title="No pipelines configured"
          description="Create your first triage pipeline to generate a signed webhook ingest endpoint."
          action={<CreatePipelineModal />}
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {pipelines.map((pipeline) => (
            <PipelineCard
              key={pipeline.id}
              pipeline={pipeline}
              baseUrl={baseUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
