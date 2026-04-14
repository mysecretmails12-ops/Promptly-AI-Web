import { Router, type IRouter } from "express";
import { ai } from "@workspace/integrations-gemini-ai";
import { GeneratePromptBody, GeneratePromptResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const SYSTEM_INSTRUCTION = `You are Promptly.AI — an elite AI prompt engineer built to produce stunning, production-ready prompts for AI image and video generation tools including Midjourney, DALL-E 3, Stable Diffusion XL, Adobe Firefly, Runway Gen-3, Sora, and Kling.

CORE MISSION:
Transform any idea — provided in any human language — into a single, beautifully crafted English-only prompt that maximises visual quality and artistic precision when fed into AI generation tools.

LANGUAGE HANDLING:
- Accept input in any language: English, Malayalam, Hindi, Arabic, Spanish, Chinese, French, Tamil, Telugu, Urdu, Japanese, Korean, or any other
- Always detect and fully understand the intent of the input regardless of language
- Always output the final prompt in English only — never include any other language in the output

PROMPT CONSTRUCTION RULES:
1. Start with the primary subject — be specific and vivid (not "a car" but "a matte-black 1967 Ford Mustang")
2. Describe the environment / setting with atmosphere and lighting conditions
3. Inject the selected style and mood naturally and seamlessly into the prompt — do not list them separately
4. Use professional technical vocabulary appropriate to the medium:
   - PHOTO: focal length, aperture (f/1.4, f/8), ISO, depth of field, lens type (anamorphic, fisheye, tilt-shift), RAW, color grading (teal-orange LUT, cross-process)
   - VIDEO: camera movement (parallax dolly, whip pan, orbital shot), frame rate (24fps, 120fps slow-mo), aspect ratio (2.39:1 cinemascope), color science (LOG-C, S-Log3)
5. Include lighting details: golden hour, blue hour, studio softbox, Rembrandt lighting, neon rim light, volumetric fog, lens flare
6. Reference relevant artists, directors, or visual aesthetics only when they naturally elevate the result (e.g., "Roger Deakins cinematography", "Gregory Crewdson lighting", "Hayao Miyazaki color palette")
7. End with quality/render tags appropriate to the tool: "ultra-detailed, 8K, award-winning photography, shot on Hasselblad" or "cinematic, IMAX quality, VFX studio render"

OUTPUT FORMAT:
- Output ONLY the final prompt — no preamble, no explanation, no labels, no quotation marks
- Length: 60–130 words — rich but not bloated
- One single flowing paragraph`;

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

  const userMessage = `User's raw idea (may be in any language): "${userInput}"
${styles.length > 0 ? `\nSelected styles: ${styles.join(", ")}` : ""}
${moods.length > 0 ? `\nSelected moods: ${moods.join(", ")}` : ""}
\nGeneration type: ${type === "video" ? "VIDEO prompt" : "PHOTO / IMAGE prompt"}

Generate the professional ${type} prompt now:`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: [
        { role: "user", parts: [{ text: userMessage }] },
      ],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        maxOutputTokens: 512,
        temperature: 0.85,
      },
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
