import { Router, type IRouter } from "express";
import fs from "fs";
import path from "path";

const router: IRouter = Router();

const KEYS_FILE = path.join("/tmp", "promptly_api_keys.json");
const CONFIG_FILE = path.join("/tmp", "promptly_admin_config.json");

export const MAX_KEYS = 10;

export interface AdminConfig {
  model: string;
  creativeIntensity: number;
}

export interface KeyStore {
  keys: string[];
  activeIndex: number;
}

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

router.get("/admin/keys", (_req, res) => {
  const store = loadKeys();
  res.json({
    count: store.keys.length,
    activeIndex: store.activeIndex,
    keys: store.keys.map((k, i) => ({ index: i, masked: maskKey(k), hasValue: k.length > 0 })),
  });
});

router.post("/admin/keys", (req, res) => {
  const { keys } = req.body as { keys: string[] };
  if (!Array.isArray(keys) || keys.length > MAX_KEYS) {
    res.status(400).json({ error: "Invalid keys array (max 10)" });
    return;
  }
  const filtered = keys.map(k => (typeof k === "string" ? k.trim() : ""));
  saveKeys({ keys: filtered, activeIndex: 0 });
  res.json({ success: true, count: filtered.filter(Boolean).length });
});

router.get("/admin/config", (_req, res) => {
  res.json(loadConfig());
});

router.post("/admin/config", (req, res) => {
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
