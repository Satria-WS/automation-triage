"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card p-10 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-red-400" />
      <h2 className="text-base font-semibold">Failed to load dashboard</h2>
      <p className="mt-1 max-w-md text-xs text-muted-foreground">
        {error.message || "An unexpected error occurred."}
      </p>
      <Button className="mt-4" size="sm" onClick={reset}>
        Try Again
      </Button>
    </div>
  );
}
