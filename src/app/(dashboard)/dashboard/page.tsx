import { PriorityStatsCards } from "@/features/triage/components/priority-stats-cards";
import { TriageFeedTable } from "@/features/triage/components/triage-feed-table";
import { WebhookSimulatorDrawer } from "@/features/triage/components/webhook-simulator-drawer";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Live Triage Feed
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time Gemini classification &amp; MCP tool execution telemetry
            (auto-refreshes every 5s).
          </p>
        </div>
        <WebhookSimulatorDrawer />
      </div>

      <PriorityStatsCards />
      <TriageFeedTable />
    </div>
  );
}
