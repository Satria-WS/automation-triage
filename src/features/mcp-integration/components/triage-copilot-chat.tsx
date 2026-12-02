"use client";

import { useState, type FormEvent } from "react";
import { useChat, fetchServerSentEvents } from "@tanstack/ai-react";
import { Bot, Loader2, Send, Sparkles, Square, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const SUGGESTED_PROMPTS = [
  "Summarize my highest-priority recent triage events.",
  "Send a Telegram alert summarizing the latest CRITICAL incident.",
  "Log a test audit row to Google Sheets for today's triage review.",
];

export function TriageCopilotChat() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, isLoading, error, stop } = useChat({
    threadId: "triage-copilot",
    connection: fetchServerSentEvents("/api/chat"),
  });

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await sendMessage(trimmed);
  }

  return (
    <Card className="flex h-[calc(100vh-12rem)] flex-col">
      <CardHeader className="border-b border-border py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <CardTitle className="text-base">
              TriageFlow Copilot (Gemini + MCP Tools)
            </CardTitle>
          </div>
          <Badge variant="outline">/api/mcp Connected</Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <Bot className="mb-3 h-10 w-10 text-primary/80" />
            <p className="text-sm font-medium">
              Ask Copilot to inspect recent incidents or trigger MCP tools
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 max-w-xl">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="rounded-lg border border-border bg-secondary/60 px-3 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => {
          const isUser = message.role === "user";
          return (
            <div
              key={message.id}
              className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}
            >
              {!isUser && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                  isUser
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-secondary/50 text-foreground"
                }`}
              >
                {message.parts.map((part, idx) => {
                  if (part.type === "text") {
                    return (
                      <p key={idx} className="whitespace-pre-wrap leading-relaxed">
                        {part.content}
                      </p>
                    );
                  }
                  if (part.type === "tool-call") {
                    return (
                      <div
                        key={idx}
                        className="my-1.5 rounded border border-border bg-background/70 px-2.5 py-1.5 font-mono text-xs text-muted-foreground"
                      >
                        MCP Tool Call: <span className="text-primary">{part.name}</span>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>
              {isUser && (
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
            {error.message}
          </div>
        )}
      </CardContent>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border p-4"
      >
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about triage events or trigger Telegram / Slack / Sheets..."
          disabled={isLoading}
        />
        {isLoading ? (
          <Button type="button" variant="outline" onClick={stop}>
            <Square className="h-4 w-4" />
            Stop
          </Button>
        ) : (
          <Button type="submit" disabled={!input.trim()}>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Send
          </Button>
        )}
      </form>
    </Card>
  );
}
