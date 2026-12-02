export interface McpEndpointDto {
  id: string;
  userId: string;
  name: string;
  transport: string;
  serverUrl: string;
  authHeader: string | null;
  enabledTools: string[];
  isBuiltIn: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiscoveredMcpTool {
  name: string;
  title?: string;
  description?: string;
}

export interface McpToolExecutionLog {
  serverName: string;
  toolName: string;
  args: Record<string, unknown>;
  status: "SUCCESS" | "FAILED" | "SKIPPED";
  output: string;
}
