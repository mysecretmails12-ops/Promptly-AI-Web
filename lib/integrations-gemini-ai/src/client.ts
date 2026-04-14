import { GoogleGenAI } from "@google/genai";

// Priority: user's own GEMINI_API_KEY → Replit AI Integration keys
const apiKey =
  process.env.GEMINI_API_KEY ||
  process.env.AI_INTEGRATIONS_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error(
    "No Gemini API key found. Add GEMINI_API_KEY to Secrets, or provision the Gemini AI integration.",
  );
}

const useIntegrationProxy =
  !process.env.GEMINI_API_KEY &&
  !!process.env.AI_INTEGRATIONS_GEMINI_BASE_URL;

export const ai = new GoogleGenAI(
  useIntegrationProxy
    ? {
        apiKey,
        httpOptions: {
          apiVersion: "",
          baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
        },
      }
    : { apiKey },
);
