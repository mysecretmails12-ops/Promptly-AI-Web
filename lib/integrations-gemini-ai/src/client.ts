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

// When using the Replit AI integration proxy, we need to point at its base URL.
// When using a direct GEMINI_API_KEY we use the SDK defaults (v1beta) so that
// systemInstruction and other beta features remain available.
const useIntegrationProxy =
  !process.env.GEMINI_API_KEY &&
  !!process.env.AI_INTEGRATIONS_GEMINI_BASE_URL;

export const ai = useIntegrationProxy
  ? new GoogleGenAI({
      apiKey,
      httpOptions: {
        apiVersion: "",
        baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL!,
      },
    })
  : new GoogleGenAI({ apiKey });
