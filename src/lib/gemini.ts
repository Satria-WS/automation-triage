import { GoogleGenAI } from "@google/genai";
import { geminiText } from "@tanstack/ai-gemini";

let genAiSingleton: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  if (!genAiSingleton) {
    genAiSingleton = new GoogleGenAI({ apiKey });
  }
  return genAiSingleton;
}

export const GEMINI_MODEL = "gemini-3.5-flash-lite" as const;

export function getGeminiTextAdapter(model: typeof GEMINI_MODEL = GEMINI_MODEL) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return geminiText(model);
}
