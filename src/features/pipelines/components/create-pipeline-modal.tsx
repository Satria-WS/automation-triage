"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePipeline } from "@/features/pipelines/hooks/use-create-pipeline";

export function CreatePipelineModal() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [webhookSlug, setWebhookSlug] = useState("");
  const [systemInstruction, setSystemInstruction] = useState(
    "Classify incoming webhook payloads by urgency and category. Flag production outages as CRITICAL."
  );
  const [routeTelegram, setRouteTelegram] = useState(true);
  const [routeSlack, setRouteSlack] = useState(false);
  const [routeSheets, setRouteSheets] = useState(true);

  const createMutation = useCreatePipeline();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        name,
        webhookSlug,
        systemInstruction,
        routeTelegram,
        routeSlack,
        routeSheets,
      });
      setName("");
      setWebhookSlug("");
      setOpen(false);
    } catch {
      // `onError` already shows a toast; keep the form open for a retry.
    }
  }

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus className="h-4 w-4" />
        New Pipeline
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent onClose={() => setOpen(false)}>
          <DialogHeader>
            <DialogTitle>Create Triage Pipeline</DialogTitle>
            <DialogDescription>
              Provision a new public webhook URL with custom Gemini routing rules.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="pipe-name">Pipeline Name</Label>
              <Input
                id="pipe-name"
                required
                placeholder="Billing & Stripe Alerts"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pipe-slug">Webhook Slug</Label>
              <Input
                id="pipe-slug"
                required
                placeholder="billing-stripe-alerts"
                value={webhookSlug}
                onChange={(e) =>
                  setWebhookSlug(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
                  )
                }
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pipe-inst">System Classification Instruction</Label>
              <Textarea
                id="pipe-inst"
                required
                rows={3}
                value={systemInstruction}
                onChange={(e) => setSystemInstruction(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <span className="text-xs">Telegram</span>
                <Switch
                  checked={routeTelegram}
                  onCheckedChange={setRouteTelegram}
                />
              </div>
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <span className="text-xs">Slack</span>
                <Switch checked={routeSlack} onCheckedChange={setRouteSlack} />
              </div>
              <div className="flex items-center justify-between rounded-md border border-border px-3 py-2">
                <span className="text-xs">Sheets</span>
                <Switch
                  checked={routeSheets}
                  onCheckedChange={setRouteSheets}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Create Pipeline
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
