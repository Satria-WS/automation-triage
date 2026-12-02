import Link from "next/link";
import { ArrowRight, Bot, Server, ShieldCheck, Webhook, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 font-bold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Zap className="h-4 w-4" />
            </span>
            <span>TriageFlow AI</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign In
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">
                Get Started
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex-1 max-w-6xl px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <Badge className="mb-4">
            Gemini 2.5 Flash • Streamable HTTP MCP • TanStack AI
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
            Automated Webhook Triage &amp; MCP Notification Pipeline
          </h1>
          <p className="mt-4 text-base text-muted-foreground sm:text-lg">
            Ingest webhooks, contact forms, and forwarded emails. Classify
            priority and sentiment deterministically with Google Gemini, then
            dispatch alerts to Telegram, Slack, and Google Sheets through a
            built-in Streamable HTTP MCP Server.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/register">
              <Button size="lg">
                Launch Your Pipeline
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg">
                Open Operator Dashboard
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader>
              <Webhook className="h-5 w-5 text-primary mb-2" />
              <CardTitle className="text-sm">Signed Webhook Ingest</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Unique per-pipeline ingest slugs verified with{" "}
              <code className="font-mono">x-webhook-secret</code> and Zod
              schemas.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <ShieldCheck className="h-5 w-5 text-primary mb-2" />
              <CardTitle className="text-sm">Gemini Structured Triage</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Deterministic priority, category, sentiment, 2-sentence summary,
              and next action extraction.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Server className="h-5 w-5 text-primary mb-2" />
              <CardTitle className="text-sm">Built-In /api/mcp Server</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Stateless Vercel-ready Streamable HTTP MCP server wrapping
              Telegram, Slack, and Google Sheets.
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <Bot className="h-5 w-5 text-primary mb-2" />
              <CardTitle className="text-sm">Interactive Copilot</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Real-time streaming AI Copilot powered by{" "}
              <code className="font-mono">@tanstack/ai-react</code> and live MCP
              tools.
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
