# TriageFlow AI — Automated Webhook Triage & MCP Notification Pipeline

TriageFlow AI is a full-stack Next.js (App Router) event triage and automation pipeline that ingests incoming webhooks, contact forms, or forwarded emails, classifies priority/category/sentiment deterministically with **Google Gemini (`gemini-3.5-flash-lite`)**, and dispatches structured notifications to **Telegram**, **Slack**, and **Google Sheets** through a built-in **Streamable HTTP MCP Server (`/api/mcp`)** and **TanStack AI MCP Client (`@tanstack/ai-mcp`)**.

## Architecture & Design Trade-offs

1. **Built-In Stateless Streamable HTTP MCP Server (`/api/mcp`):**
   - Hosted directly inside Next.js using `@modelcontextprotocol/sdk` (`McpServer` + `WebStandardStreamableHTTPServerTransport` with `sessionIdGenerator: undefined`).
   - **Trade-off:** Stateless per-request transport eliminates in-memory session state, making it 100% compatible with Vercel Serverless Functions at zero extra hosting cost, at the expense of per-request MCP handshake overhead.
   - Protected via `Authorization: Bearer <MCP_INTERNAL_SECRET>`.
2. **Server-Only MCP Client Factory (`src/features/mcp-integration/services/mcp-client-factory.ts`):**
   - Strictly `import "server-only"`, supporting only `http` and `sse` transports (no `stdio` child processes) and gating tools against `McpEndpoint.enabledTools` and `PipelineRule` routing flags.
3. **Two-Stage AI Pipeline (Structured Classification + MCP Dispatch):**
   - Stage 1 (`classify-payload.ts`): Calls `@google/genai` with `responseMimeType: "application/json"` and an explicit `responseSchema` for deterministic `priority`, `category`, `sentiment`, `summary`, and `suggestedAction`.
   - Stage 2 (`execute-mcp-dispatch.ts`): Passes filtered MCP tools into `@tanstack/ai` `chat()` with `@tanstack/ai-gemini` and records every tool invocation into `TriageEvent.mcpToolCalls`.
4. **Feature-Based Boundaries & TanStack Query:**
   - Thin `src/app/` routing layer; isolated `src/features/*` domains with no cross-feature imports; `ActionResponse<T>` return contract; and TanStack Query (`refetchInterval: 5000`) for live dashboard telemetry.

## Setup & Local Development

1. Copy `.env.example` to `.env` and fill in your **Neon PostgreSQL** (`DATABASE_URL`, `DIRECT_URL`), **Gemini** (`GEMINI_API_KEY`), **Better Auth** (`AUTH_SECRET`), and `MCP_INTERNAL_SECRET` values.
2. Push the Prisma schema and seed demo data:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
