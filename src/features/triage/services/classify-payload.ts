import "server-only";

import { Type } from "@google/genai";
import { GEMINI_MODEL, getGeminiClient } from "@/lib/gemini";
import { triageClassificationSchema } from "@/features/triage/schemas/triage-schema";
import type { TriageClassification } from "@/features/triage/types/triage.types";

const CLASSIFICATION_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    priority: {
      type: Type.STRING,
      enum: ["CRITICAL", "HIGH", "MEDIUM", "LOW"],
    },
    category: {
      type: Type.STRING,
      enum: [
        "BUG_REPORT",
        "BILLING",
        "SALES_LEAD",
        "FEATURE_REQUEST",
        "SPAM",
      ],
    },
    sentiment: {
      type: Type.STRING,
      enum: ["NEGATIVE", "NEUTRAL", "POSITIVE"],
    },
    summary: {
      type: Type.STRING,
      description: "A concise 2-sentence summary of the incoming event.",
    },
    suggestedAction: {
      type: Type.STRING,
      description: "Concrete recommended next action for the team.",
    },
  },
  required: ["priority", "category", "sentiment", "summary", "suggestedAction"],
};

export async function classifyPayload(params: {
  systemInstruction: string;
  sourceType: string;
  senderInfo?: string | null;
  rawPayload: unknown;
}): Promise<TriageClassification> {
  const ai = getGeminiClient();

  const prompt = [
    `System Routing Instruction: ${params.systemInstruction}`,
    `Source Type: ${params.sourceType}`,
    `Sender Info: ${params.senderInfo || "unknown"}`,
    `Incoming Payload:\n${JSON.stringify(params.rawPayload, null, 2)}`,
  ].join("\n\n");

  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: CLASSIFICATION_RESPONSE_SCHEMA,
      systemInstruction:
        "You are an automated event triage classifier. Classify the incoming payload strictly according to the JSON schema. Keep summary to 2 concise sentences.",
    },
  });

  const text = response.text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty classification response.");
  }

  const parsedJson = JSON.parse(text);
  return triageClassificationSchema.parse(parsedJson);
}
