import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { GeneratePromptBody, GeneratePromptResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/generate-prompt", async (req, res) => {
  const parsed = GeneratePromptBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { userInput, type, styles = [], moods = [] } = parsed.data;

  if (!userInput || userInput.trim() === "") {
    res.status(400).json({ error: "userInput is required" });
    return;
  }

  const systemPrompt = `You are an expert AI prompt engineer specializing in crafting highly detailed, professional prompts for AI image and video generation tools (Midjourney, DALL-E, Stable Diffusion, Runway, Sora, etc.).

Your task: The user will provide an idea in ANY language. You must:
1. Understand the core concept regardless of language
2. Expand it into a vivid, highly detailed, professional English-only prompt
3. Incorporate any specified style and mood descriptors naturally
4. Use technical photography/cinematography/art direction vocabulary
5. Output ONLY the final prompt — no explanations, no preamble, just the prompt itself

Rules:
- Always output in English only, no matter the input language
- Be specific about lighting, composition, color palette, atmosphere, technical specs
- For ${type === "photo" ? "photo" : "video"} prompts, use appropriate ${type === "photo" ? "photography terminology (lens, aperture, ISO, DOF, etc.)" : "cinematography terminology (camera movement, frame rate, aspect ratio, etc.)"}
- Aim for 50-120 words — detailed but not overwhelming
- Do not add quotation marks around the output`;

  const userMessage = `User's raw idea: "${userInput}"
${styles.length > 0 ? `\nStyle preferences: ${styles.join(", ")}` : ""}
${moods.length > 0 ? `\nMood preferences: ${moods.join(", ")}` : ""}
${type === "video" ? "\nThis is for VIDEO generation." : "\nThis is for PHOTO/IMAGE generation."}

Generate the professional ${type} prompt:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: "user", parts: [{ text: systemPrompt + "\n\n" + userMessage }] },
      ],
      config: { maxOutputTokens: 8192 },
    });

    const promptText = response.text?.trim() ?? "";

    if (!promptText) {
      res.status(500).json({ error: "Failed to generate prompt" });
      return;
    }

    const result = GeneratePromptResponse.parse({ prompt: promptText });
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Gemini prompt generation failed");
    res.status(500).json({ error: "Failed to generate prompt" });
  }
});

export default router;
