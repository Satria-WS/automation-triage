export type TriageEventFilters = {
  priority?: string;
  status?: string;
  pipelineId?: string;
  search?: string;
};

export const queryKeys = {
  triage: {
    all: ["triage"] as const,
    list: (filters: TriageEventFilters = {}) =>
      ["triage", "list", filters] as const,
    detail: (eventId: string) => ["triage", "detail", eventId] as const,
    stats: () => ["triage", "stats"] as const,
  },
  pipelines: {
    all: ["pipelines"] as const,
    list: () => ["pipelines", "list"] as const,
  },
  mcpServers: {
    all: ["mcp-servers"] as const,
    list: () => ["mcp-servers", "list"] as const,
  },
} as const;
