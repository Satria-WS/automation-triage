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

export function getGeminiTextAdapter(model: "gemini-2.5-flash" = "gemini-2.5-flash") {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }
  return geminiText(model);
}
