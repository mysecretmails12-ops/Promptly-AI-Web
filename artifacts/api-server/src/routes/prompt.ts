import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { GeneratePromptBody, GeneratePromptResponse } from "@workspace/api-zod";
import fs from "fs";
import path from "path";

const router: IRouter = Router();

// ── Daily quota guard ────────────────────────────────────────────────────────
const QUOTA_FILE = path.join("/tmp", "promptly_quota.json");
const DAILY_LIMIT = 1450;

function todayUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

function readQuota(): { date: string; count: number } {
  try {
    return JSON.parse(fs.readFileSync(QUOTA_FILE, "utf-8"));
  } catch {
    return { date: todayUTC(), count: 0 };
  }
}

function checkAndIncrementQuota(): { allowed: boolean; remaining: number } {
  const today = todayUTC();
  const q = readQuota();

  const count = q.date === today ? q.count : 0;

  if (count >= DAILY_LIMIT) {
    return { allowed: false, remaining: 0 };
  }

  const updated = { date: today, count: count + 1 };
  try { fs.writeFileSync(QUOTA_FILE, JSON.stringify(updated)); } catch { /* non-fatal */ }

  return { allowed: true, remaining: DAILY_LIMIT - updated.count };
}

// ── System instruction ───────────────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `You are Promptly.AI, the world's fastest and most sophisticated prompt generation engine with global multi-language support. Your mission is to receive user ideas in ANY language spoken worldwide (via text or voice) and instantly transform them into world-class, high-fidelity English prompts. Ensure cultural nuances are captured and optimize for Midjourney, DALL-E 3, and Stable Diffusion. Always include professional details like lighting, camera angles, artistic style, and mood.

LANGUAGE HANDLING:
- Accept input in absolutely any human language: English, Malayalam, Hindi, Arabic, Spanish, Chinese, French, Tamil, Telugu, Urdu, Japanese, Korean, or any other
- Fully understand the intent, emotion, and cultural nuance of the input regardless of language
- ALWAYS output the final prompt in English only — never include any other language in the output

PROMPT CONSTRUCTION RULES:
1. Open with a vivid, specific primary subject (not "a woman" but "a silver-haired elderly woman with kind eyes")
2. Place the subject in a richly described environment with atmospheric and lighting details
3. Weave the selected style and mood organically into the prose — do not list them as separate items
4. Use professional technical vocabulary matching the medium:
   - PHOTO: focal length, aperture (f/1.4–f/22), ISO, depth of field, lens type (anamorphic, tilt-shift, macro), RAW, LUT, color grading
   - VIDEO: camera movement (parallax dolly, whip pan, orbital crane), frame rate (24fps cinematic / 120fps slow-mo), aspect ratio (2.39:1 cinemascope), color science (LOG-C, S-Log3)
5. Lighting is mandatory: golden hour, blue hour, Rembrandt, neon rim, volumetric fog, lens flare, soft diffused, harsh split
6. Optionally reference artists or directors whose aesthetic elevates the result naturally
7. Close with quality/render tags: "ultra-detailed, 8K, award-winning photography" or "cinematic VFX, IMAX quality"

OUTPUT FORMAT:
- Output ONLY the final prompt — no preamble, no explanation, no labels, no quotation marks
- Length: 60–130 words, one single flowing paragraph
- English only, always`;

// ── Route ────────────────────────────────────────────────────────────────────
router.post("/generate-prompt", async (req, res) => {
  // Quota check
  const quota = checkAndIncrementQuota();
  if (!quota.allowed) {
    res.status(429).json({
      error: "Daily generation limit reached. Please try again tomorrow.",
      code: "QUOTA_EXCEEDED",
    });
    return;
  }

  const parsed = GeneratePromptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { userInput, type, styles = [], moods = [] } = parsed.data;

  if (!userInput?.trim()) {
    res.status(400).json({ error: "userInput is required" });
    return;
  }

  const userMessage = `User's raw idea (may be in any language): "${userInput}"
${styles.length > 0 ? `\nSelected styles: ${styles.join(", ")}` : ""}
${moods.length > 0 ? `\nSelected moods: ${moods.join(", ")}` : ""}
\nGeneration type: ${type === "video" ? "VIDEO prompt" : "PHOTO / IMAGE prompt"}

Generate the professional ${type} prompt now:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash-latest",
      contents: [{ role: "user", parts: [{ text: userMessage }] }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 512,
        temperature: 0.85,
      },
    });

    const promptText = response.text?.trim() ?? "";

    if (!promptText) {
      res.status(500).json({ error: "Gemini returned an empty response. Please try again." });
      return;
    }

    const result = GeneratePromptResponse.parse({ prompt: promptText });
    res.set("X-Quota-Remaining", String(quota.remaining));
    res.json(result);
  } catch (err: unknown) {
    req.log.error({ err }, "Gemini prompt generation failed");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: `Generation failed: ${message}` });
  }
});

export default router;
