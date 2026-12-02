import { Badge } from "@/components/ui/badge";

const PRIORITY_VARIANTS: Record<
  string,
  { variant: "destructive" | "warning" | "default" | "secondary"; label: string }
> = {
  CRITICAL: { variant: "destructive", label: "CRITICAL" },
  HIGH: { variant: "warning", label: "HIGH" },
  MEDIUM: { variant: "default", label: "MEDIUM" },
  LOW: { variant: "secondary", label: "LOW" },
};

export function PriorityBadge({ priority }: { priority: string }) {
  const cfg = PRIORITY_VARIANTS[priority.toUpperCase()] ?? {
    variant: "secondary" as const,
    label: priority,
  };
  return <Badge variant={cfg.variant}>{cfg.label}</Badge>;
}
