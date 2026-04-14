import React, { useState, useRef } from "react";
import { Sparkles, UploadCloud, X, Copy, RefreshCw, ChevronDown, Check, Image as ImageIcon, Video, Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { usePromptHistory } from "@/hooks/use-prompt-history";
import { TypewriterPlaceholder } from "./typewriter-placeholder";
import { AnimatedTagline } from "./animated-tagline";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import logoPath from "@assets/logo.png";

const MAX_IMAGES = 4;

const PHOTO_STYLES = ["Cinematic", "Realistic", "Abstract", "Anime", "Polaroid", "35mm", "Macro", "Digital Art"];
const PHOTO_MOODS = ["Dramatic", "Peaceful", "Energetic", "Mysterious", "Nostalgic", "Cyberpunk", "Ethereal"];

const VIDEO_STYLES = ["Drone Shot", "Tracking Shot", "Slow Motion", "Time-lapse", "Handheld", "CGI", "Stop Motion"];
const VIDEO_MOODS = ["Action-packed", "Suspenseful", "Romantic", "Epic", "Documentary", "Vlog", "Surreal"];

const PHOTO_EXAMPLES = [
  "A cinematic sunset over Tokyo, neon lights reflecting in puddles, 35mm lens...",
  "A dreamy portrait of a woman in a field of glowing flowers, soft bokeh...",
  "An old coffee shop in Paris at dawn, steam rising, moody lighting...",
];

const VIDEO_EXAMPLES = [
  "An aerial drone shot flying over a futuristic mega-city at night...",
  "A slow-motion tracking shot of a sports car drifting on a wet mountain road...",
  "A time-lapse of a flower blooming, macro lens, dramatic lighting...",
];

export function PromptGenerator() {
  const [activeTab, setActiveTab] = useState<"photo" | "video">("photo");
  const [prompt, setPrompt] = useState("");
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { history, addHistoryItem } = usePromptHistory();
  const { toast } = useToast();

  const handleStyleToggle = (style: string) => {
    setSelectedStyles(prev => prev.includes(style) ? prev.filter(s => s !== style) : [...prev, style]);
  };

  const handleMoodToggle = (mood: string) => {
    setSelectedMoods(prev => prev.includes(mood) ? prev.filter(m => m !== mood) : [...prev, mood]);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const remaining = MAX_IMAGES - uploadedImages.length;
    const toProcess = files.slice(0, remaining);

    toProcess.forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImages(prev => {
          if (prev.length >= MAX_IMAGES) return prev;
          return [...prev, event.target?.result as string];
        });
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const generatePrompt = async () => {
    if (!prompt.trim() && uploadedImages.length === 0) {
      toast({ title: "Input required", description: "Please enter a prompt idea or upload an image.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setGeneratedPrompt(null);

    await new Promise(r => setTimeout(r, 2000));

    const elements = [prompt.trim()];
    if (selectedStyles.length) elements.push(`Style: ${selectedStyles.join(", ")}`);
    if (selectedMoods.length) elements.push(`Mood: ${selectedMoods.join(", ")}`);
    if (uploadedImages.length) elements.push(`[${uploadedImages.length} Reference Image${uploadedImages.length > 1 ? "s" : ""} Included]`);

    const enhanced = `High quality, masterpiece, ${activeTab === "photo" ? "intricate details, sharp focus," : "smooth motion, high frame rate,"} ${elements.join(" | ")}. Professional grading, volumetric lighting, 8k resolution.`;

    setGeneratedPrompt(enhanced);
    addHistoryItem({ originalPrompt: prompt, enhancedPrompt: enhanced, type: activeTab });
    setIsGenerating(false);
  };

  const copyToClipboard = async (text: string) => {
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
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-md">
            Promptly.AI
          </h1>
        </div>
        <AnimatedTagline />
      </header>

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

            {/* Image Upload Area */}
            <div className="w-full space-y-3">
              {/* Thumbnails Row */}
              {uploadedImages.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                  {uploadedImages.map((src, idx) => (
                    <div key={idx} className="relative w-16 h-16 rounded-lg overflow-hidden border border-border group shrink-0">
                      <img src={src} alt={`Reference ${idx + 1}`} className="w-full h-full object-cover" />
                      <button
                        onClick={() => removeImage(idx)}
                        className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                        data-testid={`remove-image-${idx}`}
                      >
                        <X className="w-4 h-4 text-white" />
                      </button>
                    </div>
                  ))}
                  {/* Add more slot */}
                  {uploadedImages.length < MAX_IMAGES && (
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center hover:bg-white/5 transition-colors shrink-0"
                      data-testid="add-image-btn"
                    >
                      <Plus className="w-5 h-5 text-muted-foreground" />
                    </button>
                  )}
                </div>
              )}

              {/* Upload Zone (only show when no images yet) */}
              {uploadedImages.length === 0 && (
                <div
                  className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="upload-zone"
                >
                  <div className="bg-background p-4 rounded-full group-hover:scale-110 transition-transform duration-300 mb-4 shadow-sm border border-border">
                    <UploadCloud className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium mb-1">Upload reference images (Optional)</p>
                  <p className="text-xs text-muted-foreground">Up to {MAX_IMAGES} images — drag and drop or click to browse</p>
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

            {/* Prompt Input with Clear button */}
            <div className="space-y-2 relative">
              <div className="relative">
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[120px] resize-none bg-black/20 border-border text-base focus-visible:ring-primary/50 relative z-10 bg-transparent placeholder:text-transparent pr-10"
                  data-testid="prompt-input"
                />
                <TypewriterPlaceholder
                  examples={examples}
                  isActive={prompt.length === 0}
                />
                {prompt.length > 0 && (
                  <button
                    onClick={() => setPrompt("")}
                    className="absolute top-2 right-2 z-20 p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors"
                    title="Clear prompt"
                    data-testid="clear-prompt-btn"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Modifiers */}
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium mb-2 text-muted-foreground uppercase tracking-wider">Style</h3>
                <div className="flex flex-wrap gap-2">
                  {styles.map(style => (
                    <Badge
                      key={style}
                      variant={selectedStyles.includes(style) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer hover:bg-primary/80 transition-all text-xs py-1 px-3 border-border/50",
                        selectedStyles.includes(style) && "shadow-[0_0_10px_rgba(var(--primary),0.3)] bg-primary text-primary-foreground border-primary"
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
                <h3 className="text-sm font-medium mb-2 text-muted-foreground uppercase tracking-wider">Mood</h3>
                <div className="flex flex-wrap gap-2">
                  {moods.map(mood => (
                    <Badge
                      key={mood}
                      variant={selectedMoods.includes(mood) ? "default" : "outline"}
                      className={cn(
                        "cursor-pointer hover:bg-primary/80 transition-all text-xs py-1 px-3 border-border/50",
                        selectedMoods.includes(mood) && "shadow-[0_0_10px_rgba(var(--primary),0.3)] bg-primary text-primary-foreground border-primary"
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

            {/* Generate Button */}
            <div className="pt-4">
              <Button
                size="lg"
                className={cn(
                  "w-full h-14 text-lg font-bold rounded-xl transition-all duration-300 relative overflow-hidden group",
                  !isGenerating && "hover:shadow-[0_0_25px_rgba(var(--primary),0.5)] hover:scale-[1.01]",
                  isGenerating && "opacity-90 cursor-not-allowed"
                )}
                onClick={generatePrompt}
                disabled={isGenerating}
                data-testid="generate-btn"
              >
                {isGenerating ? (
                  <span className="flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Crafting Prompt...
                  </span>
                ) : (
                  <span className="flex items-center">
                    <Sparkles className="w-5 h-5 mr-2 group-hover:animate-pulse" />
                    Generate Prompt
                  </span>
                )}
              </Button>
            </div>

            {/* Generated Result */}
            {generatedPrompt && (
              <div className="pt-6 animate-in slide-in-from-bottom-4 fade-in duration-500">
                <Card className="border-primary/30 bg-primary/5 shadow-[0_0_30px_rgba(var(--primary),0.1)] relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-semibold text-primary flex items-center">
                        <Check className="w-4 h-4 mr-2" /> Ready to use
                      </h3>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedPrompt)} className="hover:bg-primary/20 hover:text-primary transition-colors" data-testid="copy-result-btn">
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={generatePrompt} className="hover:bg-primary/20 hover:text-primary transition-colors" data-testid="regenerate-btn">
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-lg leading-relaxed text-foreground font-medium selection:bg-primary/30 selection:text-white">
                      {generatedPrompt}
                    </p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </Tabs>
      </div>

      {/* History Section */}
      {history.length > 0 && (
        <Collapsible className="bg-card rounded-xl border border-border overflow-hidden backdrop-blur-sm mt-8">
          <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-white/5 transition-colors font-medium">
            <span className="flex items-center text-muted-foreground hover:text-foreground transition-colors">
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
                  <p className="text-foreground truncate font-medium">{item.enhancedPrompt}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(item.enhancedPrompt)} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8" data-testid={`copy-history-${i}`}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>
      )}
    </div>
  );
}
