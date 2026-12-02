import type { McpToolExecutionLog } from "@/features/mcp-integration/types/mcp.types";

export type TriagePriority = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type TriageCategory =
  | "BUG_REPORT"
  | "BILLING"
  | "SALES_LEAD"
  | "FEATURE_REQUEST"
  | "SPAM";
export type TriageSentiment = "NEGATIVE" | "NEUTRAL" | "POSITIVE";
export type TriageSourceType =
  | "WEBHOOK"
  | "EMAIL_FORWARD"
  | "WEB_FORM"
  | "SIMULATOR";

export interface TriageClassification {
  priority: TriagePriority;
  category: TriageCategory;
  sentiment: TriageSentiment;
  summary: string;
  suggestedAction: string;
}

export interface TriageEventDto {
  id: string;
  userId: string;
  pipelineId: string;
  pipelineName?: string;
  sourceType: string;
  senderInfo: string | null;
  rawPayload: unknown;
  priority: string;
  category: string;
  sentiment: string;
  summary: string;
  suggestedAction: string;
  mcpToolCalls: McpToolExecutionLog[];
  latencyMs: number;
  status: string;
  errorMessage: string | null;
  createdAt: string;
}

export interface TriageStatsDto {
  totalEvents: number;
  criticalCount: number;
  highCount: number;
  mediumCount: number;
  lowCount: number;
  failedCount: number;
  avgLatencyMs: number;
}
