import React, { useState, useRef, useCallback } from "react";
import { Sparkles, UploadCloud, X, Copy, RefreshCw, ChevronDown, Check, Image as ImageIcon, Video, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { usePromptHistory } from "@/hooks/use-prompt-history";
import { TypewriterPlaceholder } from "./typewriter-placeholder";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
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
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUploadedImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setUploadedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const generatePrompt = async () => {
    if (!prompt.trim() && !uploadedImage) {
      toast({ title: "Input required", description: "Please enter a prompt idea or upload an image.", variant: "destructive" });
      return;
    }

    setIsGenerating(true);
    setGeneratedPrompt(null);
    
    // Simulate AI generation
    await new Promise(r => setTimeout(r, 2000));
    
    const elements = [prompt.trim()];
    if (selectedStyles.length) elements.push(`Style: ${selectedStyles.join(", ")}`);
    if (selectedMoods.length) elements.push(`Mood: ${selectedMoods.join(", ")}`);
    if (uploadedImage) elements.push(`[Reference Image Included]`);
    
    const enhanced = `High quality, masterpiece, ${activeTab === 'photo' ? 'intricate details, sharp focus,' : 'smooth motion, high frame rate,'} ${elements.join(" | ")}. Professional grading, volumetric lighting, 8k resolution.`;
    
    setGeneratedPrompt(enhanced);
    addHistoryItem({
      originalPrompt: prompt,
      enhancedPrompt: enhanced,
      type: activeTab
    });
    setIsGenerating(false);
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Copied to clipboard!" });
    } catch (err) {
      toast({ title: "Failed to copy", variant: "destructive" });
    }
  };

  const styles = activeTab === "photo" ? PHOTO_STYLES : VIDEO_STYLES;
  const moods = activeTab === "photo" ? PHOTO_MOODS : VIDEO_MOODS;
  const examples = activeTab === "photo" ? PHOTO_EXAMPLES : VIDEO_EXAMPLES;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header */}
      <header className="flex flex-col items-center justify-center text-center space-y-2 mb-8">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-2xl mb-2 ring-1 ring-primary/20 shadow-[0_0_20px_rgba(var(--primary),0.2)]">
          <Sparkles className="w-8 h-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white drop-shadow-md">Promptly.AI</h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm md:text-base">
          Craft production-ready AI prompts for photos and videos in seconds.
        </p>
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
            <div className="w-full">
              {!uploadedImage ? (
                <div 
                  className="w-full border-2 border-dashed border-border rounded-xl p-8 flex flex-col items-center justify-center text-center hover:bg-white/5 transition-colors cursor-pointer group"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="bg-background p-4 rounded-full group-hover:scale-110 transition-transform duration-300 mb-4 shadow-sm border border-border">
                    <UploadCloud className="w-6 h-6 text-primary" />
                  </div>
                  <p className="text-sm font-medium mb-1">Upload a reference image (Optional)</p>
                  <p className="text-xs text-muted-foreground">Drag and drop or click to browse</p>
                  <input 
                    type="file" 
                    className="hidden" 
                    accept="image/*" 
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                  />
                </div>
              ) : (
                <div className="relative w-full h-48 rounded-xl overflow-hidden border border-border group">
                  <img src={uploadedImage} alt="Reference" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Button variant="destructive" size="sm" onClick={removeImage}>
                      <X className="w-4 h-4 mr-2" /> Remove Image
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Prompt Input */}
            <div className="space-y-2 relative">
              <div className="relative">
                <Textarea 
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="min-h-[120px] resize-none bg-black/20 border-border text-base focus-visible:ring-primary/50 relative z-10 bg-transparent placeholder:text-transparent"
                />
                <TypewriterPlaceholder 
                  examples={examples} 
                  isActive={prompt.length === 0} 
                />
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
                        <Button variant="ghost" size="icon" onClick={() => copyToClipboard(generatedPrompt)} className="hover:bg-primary/20 hover:text-primary transition-colors">
                          <Copy className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={generatePrompt} className="hover:bg-primary/20 hover:text-primary transition-colors">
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
                <Button variant="ghost" size="icon" onClick={() => copyToClipboard(item.enhancedPrompt)} className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8">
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
