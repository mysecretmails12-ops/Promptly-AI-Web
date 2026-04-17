import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import fs from "fs";
import path from "path";

const router: IRouter = Router();

const KEYS_FILE = path.join("/tmp", "promptly_api_keys.json");
const GROQ_KEYS_FILE = path.join("/tmp", "promptly_groq_keys.json");
const CONFIG_FILE = path.join("/tmp", "promptly_admin_config.json");
const ADMIN_EMAIL = "invisibilmails@gmail.com";

export const MAX_KEYS = 10;
export const MAX_GROQ_KEYS = 5;

export interface AdminConfig {
  model: string;
  creativeIntensity: number;
}

export interface KeyStore {
  keys: string[];
  activeIndex: number;
}

// ── Gemini key store ──────────────────────────────────────────────────────────
export function loadKeys(): KeyStore {
  try {
    return JSON.parse(fs.readFileSync(KEYS_FILE, "utf-8"));
  } catch {
    return { keys: [], activeIndex: 0 };
  }
}

export function saveKeys(store: KeyStore): void {
  try { fs.writeFileSync(KEYS_FILE, JSON.stringify(store)); } catch { /* non-fatal */ }
}

// ── Groq key store ────────────────────────────────────────────────────────────
export function loadGroqKeys(): KeyStore {
  try {
    return JSON.parse(fs.readFileSync(GROQ_KEYS_FILE, "utf-8"));
  } catch {
    return { keys: [], activeIndex: 0 };
  }
}

export function saveGroqKeys(store: KeyStore): void {
  try { fs.writeFileSync(GROQ_KEYS_FILE, JSON.stringify(store)); } catch { /* non-fatal */ }
}

// ── Config ────────────────────────────────────────────────────────────────────
export function loadConfig(): AdminConfig {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf-8"));
  } catch {
    return { model: "gemini-2.5-flash", creativeIntensity: 50 };
  }
}

export function saveConfig(config: AdminConfig): void {
  try { fs.writeFileSync(CONFIG_FILE, JSON.stringify(config)); } catch { /* non-fatal */ }
}

function maskKey(key: string): string {
  if (!key || key.length < 8) return "••••••••";
  return key.slice(0, 4) + "••••••••" + key.slice(-4);
}

async function verifyAdminToken(authHeader: string | undefined): Promise<boolean> {
  if (!authHeader?.startsWith("Bearer ")) return false;
  const idToken = authHeader.slice(7).trim();
  if (!idToken) return false;

  const firebaseApiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!firebaseApiKey) return false;

  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseApiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return false;
    const data = await res.json() as { users?: Array<{ email?: string; emailVerified?: boolean }> };
    const user = data.users?.[0];
    return user?.email === ADMIN_EMAIL && user?.emailVerified === true;
  } catch {
    return false;
  }
}

async function adminGuard(req: Request, res: Response, next: NextFunction): Promise<void> {
  const ok = await verifyAdminToken(req.headers.authorization);
  if (!ok) {
    res.status(403).json({ error: "Forbidden: admin access only." });
    return;
  }
  next();
}

// ── Gemini key routes ─────────────────────────────────────────────────────────
router.get("/admin/keys", adminGuard, (_req, res) => {
  const store = loadKeys();
  res.json({
    count: store.keys.length,
    activeIndex: store.activeIndex,
    keys: store.keys.map((k, i) => ({ index: i, masked: maskKey(k), hasValue: k.length > 0 })),
  });
});

router.post("/admin/keys", adminGuard, (req, res) => {
  const { keys } = req.body as { keys: string[] };
  if (!Array.isArray(keys) || keys.length > MAX_KEYS) {
    res.status(400).json({ error: "Invalid keys array (max 10)" });
    return;
  }
  const existing = loadKeys();
  const filtered = keys.map((k, i) => {
    if (k === "__KEEP__") return existing.keys[i] ?? "";
    return typeof k === "string" ? k.trim() : "";
  });
  saveKeys({ keys: filtered, activeIndex: 0 });
  res.json({ success: true, count: filtered.filter(Boolean).length });
});

// ── Groq key routes ───────────────────────────────────────────────────────────
router.get("/admin/groq-keys", adminGuard, (_req, res) => {
  const store = loadGroqKeys();
  res.json({
    count: store.keys.length,
    activeIndex: store.activeIndex,
    keys: store.keys.map((k, i) => ({ index: i, masked: maskKey(k), hasValue: k.length > 0 })),
  });
});

router.post("/admin/groq-keys", adminGuard, (req, res) => {
  const { keys } = req.body as { keys: string[] };
  if (!Array.isArray(keys) || keys.length > MAX_GROQ_KEYS) {
    res.status(400).json({ error: "Invalid keys array (max 5)" });
    return;
  }
  const existing = loadGroqKeys();
  const filtered = keys.map((k, i) => {
    if (k === "__KEEP__") return existing.keys[i] ?? "";
    return typeof k === "string" ? k.trim() : "";
  });
  saveGroqKeys({ keys: filtered, activeIndex: 0 });
  res.json({ success: true, count: filtered.filter(Boolean).length });
});

// ── Config routes ─────────────────────────────────────────────────────────────
router.get("/admin/config", adminGuard, (_req, res) => {
  res.json(loadConfig());
});

router.post("/admin/config", adminGuard, (req, res) => {
  const { model, creativeIntensity } = req.body as Partial<AdminConfig>;
  const current = loadConfig();
  const updated: AdminConfig = {
    model: model ?? current.model,
    creativeIntensity: typeof creativeIntensity === "number" ? creativeIntensity : current.creativeIntensity,
  };
  saveConfig(updated);
  res.json({ success: true, config: updated });
});

export default router;
