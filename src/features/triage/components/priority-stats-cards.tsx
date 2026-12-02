"use client";

import { Activity, AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTriageStatsQuery } from "@/features/triage/hooks/use-triage-stats-query";
import { formatLatency } from "@/lib/utils";

export function PriorityStatsCards() {
  const { data: stats, isLoading } = useTriageStatsQuery();

  const items = [
    {
      label: "Total Triaged Events",
      value: isLoading ? "—" : String(stats?.totalEvents ?? 0),
      icon: Activity,
      accent: "text-primary",
    },
    {
      label: "Critical & High",
      value: isLoading
        ? "—"
        : String((stats?.criticalCount ?? 0) + (stats?.highCount ?? 0)),
      icon: AlertTriangle,
      accent: "text-red-400",
    },
    {
      label: "Avg Pipeline Latency",
      value: isLoading ? "—" : formatLatency(stats?.avgLatencyMs ?? 0),
      icon: Clock,
      accent: "text-amber-400",
    },
    {
      label: "Failed Dispatches",
      value: isLoading ? "—" : String(stats?.failedCount ?? 0),
      icon: CheckCircle2,
      accent:
        (stats?.failedCount ?? 0) > 0 ? "text-red-400" : "text-emerald-400",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {item.label}
              </CardTitle>
              <Icon className={`h-4 w-4 ${item.accent}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tracking-tight">
                {item.value}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
