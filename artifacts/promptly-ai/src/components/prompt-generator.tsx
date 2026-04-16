import React, { useState, useRef, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";
import {
  Sparkles, X, Copy, ChevronDown,
  Image as ImageIcon, Video, Clock, Plus, Send, Mic, Upload, RotateCcw
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { usePromptHistory } from "@/hooks/use-prompt-history";
import { TypewriterPlaceholder } from "./typewriter-placeholder";
import { AnimatedTagline } from "./animated-tagline";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { useSpeechRecognition } from "@/hooks/use-speech-recognition";
import { cn } from "@/lib/utils";
import logoPath from "@assets/logo.png";
import { CyberneticEyeIcon } from "./cybernetic-eye-icon";
import { SettingsPanel } from "./settings-panel";
import { MasterControlPanel } from "./master-control";
import { GoogleSignInModal } from "./google-sign-in-modal";
import { useAuth } from "@/hooks/use-auth";
import { signOutUser, deleteCurrentUser } from "@/lib/firebase";

const PHOTO_STYLES = ["Cinematic", "Realistic", "Abstract", "Anime", "Polaroid", "35mm", "Macro", "Digital Art"];
const PHOTO_MOODS = ["Dramatic", "Peaceful", "Energetic", "Mysterious", "Nostalgic", "Cyberpunk", "Ethereal"];
const VIDEO_STYLES = ["Drone Shot", "Tracking Shot", "Slow Motion", "Time-lapse", "Handheld", "CGI", "Stop Motion"];
const VIDEO_MOODS = ["Action-packed", "Suspenseful", "Romantic", "Epic", "Documentary", "Vlog", "Surreal"];

const PHOTO_EXAMPLES = [
  "A cinematic sunset over Tokyo, neon lights reflecting in puddles...",
  "A dreamy portrait with soft bokeh in a field of glowing flowers...",
  "An old coffee shop in Paris at dawn, steam rising, moody light...",
];
const VIDEO_EXAMPLES = [
  "An aerial drone shot over a futuristic mega-city at night...",
  "A slow-motion car drifting on a wet mountain road...",
  "A macro time-lapse of a flower blooming, dramatic lighting...",
];

class QuotaExceededError extends Error {
  constructor() { super("Daily generation limit reached. Please try again tomorrow."); }
}

async function callGeneratePrompt(payload: {
  userInput: string;
  type: "photo" | "video";
  styles: string[];
  moods: string[];
}): Promise<string> {
  const res = await fetch("/api/generate-prompt", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (res.status === 429) throw new QuotaExceededError();
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" }));
    throw new Error(err.error ?? "Failed to generate prompt");
  }
  const data = await res.json();
  return data.prompt as string;
}

const OUTPUT_PLACEHOLDERS = [
  "Waiting for your next vision...",
  "The magic happens here...",
  "Describe your idea above and watch it transform...",
  "Your AI-crafted vision will appear here...",
];

export function PromptGenerator() {
  const [activeTab, setActiveTab] = useState<"photo" | "video">("photo");
  const [prompt, setPrompt] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [outputPlaceholderIdx, setOutputPlaceholderIdx] = useState(0);
  const [outputPlaceholderVisible, setOutputPlaceholderVisible] = useState(true);
  const [copied, setCopied] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [quotaExceeded, setQuotaExceeded] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Auth
  const { user, loading: authLoading, isAdmin } = useAuth();
  const [signInModalOpen, setSignInModalOpen] = useState(false);

  // Settings & Admin state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [masterControlOpen, setMasterControlOpen] = useState(false);
  const [versionTapCount, setVersionTapCount] = useState(0);
  const [isDark, setIsDark] = useState(true);
  const versionTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleVersionTap = useCallback(() => {
    setVersionTapCount(prev => {
      const next = prev + 1;
      if (versionTapTimerRef.current) clearTimeout(versionTapTimerRef.current);
      if (next >= 5) {
        setMasterControlOpen(true);
        setSettingsOpen(false);
        return 0;
      }
      versionTapTimerRef.current = setTimeout(() => setVersionTapCount(0), 3000);
      return next;
    });
  }, []);

  const handleThemeToggle = useCallback((dark: boolean) => {
    setIsDark(dark);
    document.documentElement.classList.toggle("dark", dark);
  }, []);

  // Imperative DOM injection — completely outside React tree, immune to overflow/transform parents
  const openSettingsRef = useRef(() => setSettingsOpen(true));
  openSettingsRef.current = () => setSettingsOpen(true);

  useEffect(() => {
    // Inject CSS rule with !important directly into document head
    const styleEl = document.createElement("style");
    styleEl.id = "promptly-eye-btn-style";
    styleEl.textContent = `
      #promptly-eye-btn {
        position: fixed !important;
        top: 20px !important;
        right: 20px !important;
        z-index: 2147483647 !important;
        background: transparent !important;
        border: none !important;
        padding: 6px !important;
        cursor: pointer !important;
        border-radius: 10px !important;
        line-height: 0 !important;
        transform: translateZ(0) !important;
        -webkit-transform: translateZ(0) !important;
        will-change: transform !important;
        touch-action: manipulation !important;
      }
    `;
    document.head.appendChild(styleEl);

    // Create the container and mount a separate React root into it
    const container = document.createElement("div");
    container.id = "promptly-eye-root";
    document.body.appendChild(container);

    const root = createRoot(container);
    root.render(
      <button
        id="promptly-eye-btn"
        aria-label="Open Settings"
        onClick={() => openSettingsRef.current()}
      >
        <CyberneticEyeIcon size={34} />
      </button>
    );

    return () => {
      root.unmount();
      document.body.removeChild(container);
      const s = document.getElementById("promptly-eye-btn-style");
      if (s) document.head.removeChild(s);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cooldown countdown
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Cycle output placeholder with fade
  useEffect(() => {
    if (generatedPrompt || isGenerating) return;
    const interval = setInterval(() => {
      setOutputPlaceholderVisible(false);
      setTimeout(() => {
        setOutputPlaceholderIdx(i => (i + 1) % OUTPUT_PLACEHOLDERS.length);
        setOutputPlaceholderVisible(true);
      }, 400);
    }, 3200);
    return () => clearInterval(interval);
  }, [generatedPrompt, isGenerating]);

  // Typing animation when a new prompt arrives
  useEffect(() => {
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);

    if (!generatedPrompt) {
      setDisplayedText("");
      setIsTyping(false);
      return;
    }

    setDisplayedText("");
    setIsTyping(true);

    let i = 0;
    // Adaptive speed: target ~2 seconds max for long prompts, faster for short
    const msPerChar = Math.max(12, Math.min(28, 2400 / generatedPrompt.length));

    const tick = () => {
      i++;
      setDisplayedText(generatedPrompt.slice(0, i));
      if (i < generatedPrompt.length) {
        typingTimerRef.current = setTimeout(tick, msPerChar);
      } else {
        setIsTyping(false);
      }
    };

    typingTimerRef.current = setTimeout(tick, msPerChar);
    return () => { if (typingTimerRef.current) clearTimeout(typingTimerRef.current); };
  }, [generatedPrompt]);

  const { history, addHistoryItem } = usePromptHistory();
  const { toast } = useToast();

  const { isListening, toggle: toggleMic } = useSpeechRecognition({
    onResult: (transcript) => {
      setPrompt((prev) => prev ? `${prev} ${transcript}` : transcript);
      toast({ title: "Voice captured", description: transcript });
    },
    onError: (err) => toast({ title: "Voice error", description: err, variant: "destructive" }),
  });

  const handleStyleToggle = (style: string) =>
    setSelectedStyles((prev) => prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]);

  const handleMoodToggle = (mood: string) =>
    setSelectedMoods((prev) => prev.includes(mood) ? prev.filter(m => m !== mood) : [...prev, mood]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImages(prev => [...prev, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) =>
    setUploadedImages(prev => prev.filter((_, i) => i !== index));

  const generatePrompt = async () => {
    if (isGenerating || cooldown > 0 || quotaExceeded) return;
    // Require sign-in before generating
    if (!user) {
      setSignInModalOpen(true);
      return;
    }
    if (!prompt.trim() && uploadedImages.length === 0) {
      toast({ title: "Input required", description: "Please enter a prompt idea or upload an image.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setGeneratedPrompt(null);
    setCooldown(10);

    try {
      const userInput = prompt.trim() || "Create a stunning composition from the reference images";
      const enhanced = await callGeneratePrompt({
        userInput,
        type: activeTab,
        styles: selectedStyles,
        moods: selectedMoods,
      });

      setGeneratedPrompt(enhanced);
      addHistoryItem({ originalPrompt: prompt, enhancedPrompt: enhanced, type: activeTab });
    } catch (err) {
      if (err instanceof QuotaExceededError) {
        setQuotaExceeded(true);
        toast({
          title: "Daily limit reached",
          description: "1,450 requests used today. Resets at midnight UTC.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Generation failed",
          description: err instanceof Error ? err.message : "Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      // Brief "Copied!" flash, then wipe the output area back to placeholder
      setTimeout(() => {
        setCopied(false);
        setGeneratedPrompt(null);
      }, 900);
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  const copyHistoryItem = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied to clipboard!" });
    } catch {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  const styles = activeTab === "photo" ? PHOTO_STYLES : VIDEO_STYLES;
  const moods = activeTab === "photo" ? PHOTO_MOODS : VIDEO_MOODS;
  const examples = activeTab === "photo" ? PHOTO_EXAMPLES : VIDEO_EXAMPLES;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">

      {/* Header */}
      <header className="flex flex-col items-center justify-center text-center space-y-3 mb-8">
        <div className="flex items-center justify-center gap-3 mb-1">
          <img
            src={logoPath}
            alt="Promptly.AI logo"
            className="w-14 h-14 md:w-16 md:h-16 object-contain rounded-xl shadow-[0_0_20px_rgba(59,130,246,0.4)]"
          />
          <h1
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-white"
            style={{
              textShadow:
                "0 0 8px rgba(147,210,255,0.9), 0 0 20px rgba(100,180,255,0.6), 0 0 40px rgba(59,130,246,0.4)",
            }}
          >
            Promptly.AI
          </h1>
        </div>
        <AnimatedTagline />
      </header>

      {/* Eye button + user avatar — mounted imperatively via useEffect above */}

      {/* Settings Panel */}
      <SettingsPanel
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        onVersionTap={handleVersionTap}
        versionTapCount={versionTapCount}
        isDark={isDark}
        onThemeToggle={handleThemeToggle}
        isAdmin={isAdmin}
        onMasterControl={() => { setSettingsOpen(false); setTimeout(() => setMasterControlOpen(true), 200); }}
        user={user}
        onLogout={async () => { setSettingsOpen(false); await signOutUser(); }}
        onDeleteAccount={async () => { setSettingsOpen(false); await deleteCurrentUser(); }}
      />

      {/* Master Control Panel */}
      <MasterControlPanel
        open={masterControlOpen}
        onOpenChange={setMasterControlOpen}
      />

      {/* Google Sign-In Modal */}
      <GoogleSignInModal
        open={signInModalOpen}
        onOpenChange={setSignInModalOpen}
      />

      {/* User avatar — fixed top-right, left of settings eye */}
      {user && (
        <div
          style={{
            position: "fixed",
            top: "14px",
            right: "72px",
            zIndex: 9998,
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <button
            onClick={() => setSettingsOpen(true)}
            title={`Signed in as ${user.displayName ?? user.email}`}
            style={{ background: "none", border: "none", cursor: "pointer", padding: 0, lineHeight: 0 }}
          >
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName ?? "User"}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "2px solid rgba(0,200,255,0.6)",
                  boxShadow: "0 0 10px rgba(0,200,255,0.4)",
                  objectFit: "cover",
                }}
              />
            ) : (
              <div style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#00c8ff,#3b82f6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                fontWeight: 700,
                color: "white",
                border: "2px solid rgba(0,200,255,0.5)",
              }}>
                {(user.displayName ?? user.email ?? "U")[0].toUpperCase()}
              </div>
            )}
          </button>
        </div>
      )}

      {/* Main Content */}
      <div className="bg-card rounded-2xl border border-border shadow-xl overflow-hidden backdrop-blur-xl">
        <Tabs
          defaultValue="photo"
          onValueChange={(v) => {
            setActiveTab(v as "photo" | "video");
            setSelectedStyles([]);
            setSelectedMoods([]);
          }}
          className="w-full"
        >
          <div className="p-4 border-b border-border bg-background/50">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 bg-black/40 p-1 rounded-xl">
              <TabsTrigger value="photo" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all duration-300">
                <ImageIcon className="w-4 h-4 mr-2" />
                Photo Prompts
              </TabsTrigger>
              <TabsTrigger value="video" className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground transition-all duration-300">
                <Video className="w-4 h-4 mr-2" />
                Video Prompts
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-4 md:p-6 space-y-6">

            {/* Reference Images — Unlimited */}
            <div className="w-full space-y-2">

              {/* Always-visible upload zone */}
              <div
                className="w-full border-2 border-dashed border-border/60 rounded-xl p-5 flex items-center justify-center hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer group"
                onClick={() => fileInputRef.current?.click()}
                data-testid="upload-zone"
              >
                <div className="p-3 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-colors group-hover:scale-110 transform duration-200">
                  <Upload className="w-5 h-5 text-primary" />
                </div>
              </div>

              {/* Thumbnails row */}
              {uploadedImages.length > 0 && (
                <div className="flex gap-2 flex-wrap pt-1">
                  {uploadedImages.map((src, idx) => (
                    <div key={idx} className="relative w-14 h-14 rounded-lg overflow-hidden border border-border group shrink-0">
                      <img src={src} alt={`Reference ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        data-testid={`remove-image-${idx}`}
                      >
                        <X className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-14 h-14 rounded-lg border-2 border-dashed border-border/60 flex items-center justify-center hover:bg-primary/10 hover:border-primary/40 transition-colors shrink-0"
                    data-testid="add-image-btn"
                  >
                    <Plus className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
              )}

              <input
                type="file"
                className="hidden"
                accept="image/*"
                multiple
                ref={fileInputRef}
                onChange={handleImageUpload}
                data-testid="file-input"
              />
            </div>

            {/* Prompt Ideas Input */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Prompt Ideas
              </h3>
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                      e.preventDefault();
                      generatePrompt();
                    }
                  }}
                  rows={4}
                  className={cn(
                    "w-full resize-none rounded-xl bg-black/30 border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all pb-12 placeholder:text-transparent",
                    prompt.length > 0 ? "pt-3 pl-3 pr-8" : "p-3"
                  )}
                  data-testid="prompt-input"
                />

                <TypewriterPlaceholder examples={examples} isActive={prompt.length === 0} />

                {/* Clear button top-right */}
                {prompt.length > 0 && (
                  <button
                    onClick={() => setPrompt("")}
                    className="absolute top-2 right-2 z-20 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
                    title="Clear"
                    data-testid="clear-prompt-btn"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {/* Mic + Send buttons bottom-right */}
                <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                  <button
                    onClick={toggleMic}
                    className={cn(
                      "p-2 rounded-lg transition-all duration-200",
                      isListening
                        ? "bg-red-500/20 text-red-400 ring-1 ring-red-500/50 animate-pulse"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                    )}
                    title={isListening ? "Stop listening" : "Speak your idea (any language)"}
                    data-testid="mic-btn"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                  <button
                    onClick={generatePrompt}
                    disabled={isGenerating || cooldown > 0 || quotaExceeded}
                    className={cn(
                      "relative p-2 rounded-lg text-primary-foreground transition-all duration-200 shadow-md min-w-[36px] flex items-center justify-center",
                      quotaExceeded
                        ? "bg-red-600/70 cursor-not-allowed"
                        : !isGenerating && cooldown === 0
                          ? "bg-primary hover:bg-primary/80 hover:shadow-[0_0_12px_rgba(59,130,246,0.6)] hover:scale-105"
                          : "bg-primary opacity-60 cursor-not-allowed"
                    )}
                    title={
                      quotaExceeded ? "Daily limit reached — resets at midnight UTC"
                        : cooldown > 0 ? `Please wait ${cooldown}s`
                        : "Generate prompt (Ctrl+Enter)"
                    }
                    data-testid="send-btn"
                  >
                    {quotaExceeded ? (
                      <span className="text-[10px] font-bold leading-none">Limit</span>
                    ) : isGenerating ? (
                      <Sparkles className="w-4 h-4 animate-spin" />
                    ) : cooldown > 0 ? (
                      <span className="text-xs font-bold tabular-nums leading-none">{cooldown}s</span>
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              {isListening && (
                <p className="text-xs text-red-400 animate-pulse pl-1">
                  Listening... speak in any language
                </p>
              )}
            </div>

            {/* Style + Mood */}
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Style</h3>
                <div className="flex flex-wrap gap-2">
                  {styles.map(style => (
                    <Badge
                      key={style}
                      variant={selectedStyles.includes(style) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer hover:bg-primary/80 transition-all text-xs py-1 px-3 border-border/50",
                        selectedStyles.includes(style) && "shadow-[0_0_10px_rgba(59,130,246,0.3)] bg-primary text-primary-foreground border-primary"
                      )}
                      onClick={() => handleStyleToggle(style)}
                      data-testid={`style-badge-${style}`}
                    >
                      {style}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-2">Mood</h3>
                <div className="flex flex-wrap gap-2">
                  {moods.map(mood => (
                    <Badge
                      key={mood}
                      variant={selectedMoods.includes(mood) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer hover:bg-primary/80 transition-all text-xs py-1 px-3 border-border/50",
                        selectedMoods.includes(mood) && "shadow-[0_0_10px_rgba(59,130,246,0.3)] bg-primary text-primary-foreground border-primary"
                      )}
                      onClick={() => handleMoodToggle(mood)}
                      data-testid={`mood-badge-${mood}`}
                    >
                      {mood}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            {/* Your AI Vision Output — always present */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest">
                Your AI Vision
              </h3>

              {/* Output box */}
              <div className={cn(
                "relative w-full rounded-xl border transition-all duration-500 min-h-[110px]",
                generatedPrompt || isGenerating
                  ? "bg-primary/5 border-primary/30 shadow-[0_0_24px_rgba(59,130,246,0.1)]"
                  : "bg-black/20 border-border/40"
              )}>
                {/* Top accent gradient line */}
                <div className={cn(
                  "absolute top-0 left-0 w-full h-[2px] rounded-t-xl bg-gradient-to-r from-transparent via-primary to-transparent transition-opacity duration-500",
                  generatedPrompt || isGenerating ? "opacity-70" : "opacity-0"
                )} />

                <div className="p-4 pr-12">
                  {isGenerating ? (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Sparkles className="w-4 h-4 animate-spin text-primary shrink-0" />
                      <span className="text-sm animate-pulse">Crafting your AI vision with Gemini...</span>
                    </div>
                  ) : generatedPrompt ? (
                    <p className="text-sm leading-relaxed text-foreground font-medium selection:bg-primary/30 selection:text-white" data-testid="generated-prompt-text">
                      {displayedText}
                      {isTyping && (
                        <span className="inline-block w-[2px] h-[1em] bg-primary ml-[1px] align-middle animate-[blink_0.7s_step-end_infinite]" />
                      )}
                    </p>
                  ) : (
                    <p
                      className="text-sm text-muted-foreground/50 italic transition-opacity duration-400"
                      style={{ opacity: outputPlaceholderVisible ? 1 : 0 }}
                    >
                      {OUTPUT_PLACEHOLDERS[outputPlaceholderIdx]}
                    </p>
                  )}
                </div>

                {/* Copy button — top-right inside the box */}
                {generatedPrompt && !isGenerating && (
                  <button
                    onClick={copyToClipboard}
                    className={cn(
                      "absolute top-3 right-3 p-1.5 rounded-lg transition-all duration-200",
                      copied
                        ? "text-green-400 bg-green-400/10 scale-110"
                        : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                    )}
                    title={copied ? "Copied! Clearing..." : "Copy & clear"}
                    data-testid="copy-result-btn"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Regenerate button — below the output box, shown once typing finishes */}
              {generatedPrompt && !isGenerating && !isTyping && (
                <div className="flex justify-end pt-1 animate-in fade-in duration-300">
                  <button
                    onClick={generatePrompt}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors px-3 py-1.5 rounded-lg hover:bg-primary/10"
                    data-testid="regenerate-btn"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Regenerate
                  </button>
                </div>
              )}
            </div>

          </div>
        </Tabs>
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <Collapsible className="bg-card rounded-xl border border-border overflow-hidden backdrop-blur-sm">
          <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-white/5 transition-colors">
            <span className="flex items-center text-muted-foreground hover:text-foreground transition-colors text-sm">
              <Clock className="w-4 h-4 mr-2" /> Recent Prompts
            </span>
            <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
          </CollapsibleTrigger>
          <CollapsibleContent className="p-4 pt-0 space-y-3 bg-black/20">
            {history.map((item, i) => (
              <div
                key={item.id}
                className="p-3 bg-background rounded-lg border border-border/50 text-sm hover:border-primary/50 transition-colors group flex justify-between gap-4 animate-in fade-in slide-in-from-top-2"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="truncate flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                      {item.type === "photo" ? <ImageIcon className="w-3 h-3 mr-1 inline" /> : <Video className="w-3 h-3 mr-1 inline" />}
                      {item.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground truncate">{item.originalPrompt || "Image Reference"}</span>
                  </div>
                  <p className="text-foreground truncate font-medium text-xs">{item.enhancedPrompt}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => copyHistoryItem(item.enhancedPrompt)} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8" data-testid={`copy-history-${i}`}>
                  <Copy className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
