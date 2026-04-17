import React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const LIKE_OPTIONS = [
  "Factually correct",
  "Creative",
  "Informative",
  "Other",
];

const DISLIKE_OPTIONS = [
  "Not creative enough",
  "Too generic",
  "Inaccurate",
  "Other",
];

interface FeedbackModalProps {
  open: boolean;
  type: "liked" | "disliked" | null;
  selected: string[];
  onToggle: (option: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function FeedbackModal({
  open,
  type,
  selected,
  onToggle,
  onSubmit,
  onCancel,
}: FeedbackModalProps) {
  if (!open || !type) return null;

  const options = type === "liked" ? LIKE_OPTIONS : DISLIKE_OPTIONS;
  const title = type === "liked" ? "What did you like?" : "What could be better?";
  const accent = type === "liked" ? "emerald" : "rose";

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center px-4 pb-6 sm:pb-0"
      onClick={onCancel}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />

      {/* Panel */}
      <div
        className="relative w-full max-w-sm rounded-2xl border border-white/10 shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200"
        style={{ background: "rgba(10,18,35,0.92)", backdropFilter: "blur(20px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top accent line */}
        <div
          className={cn(
            "absolute top-0 left-0 w-full h-[1.5px] rounded-t-2xl bg-gradient-to-r from-transparent to-transparent",
            accent === "emerald"
              ? "via-emerald-400/60"
              : "via-rose-400/60"
          )}
        />

        <div className="p-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/50 mb-0.5">
                Feedback
              </p>
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
            </div>
            <button
              onClick={onCancel}
              className="p-1.5 rounded-lg text-muted-foreground/50 hover:text-muted-foreground hover:bg-white/6 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Options */}
          <div className="flex flex-wrap gap-2 mb-5">
            {options.map((opt) => {
              const active = selected.includes(opt);
              return (
                <button
                  key={opt}
                  onClick={() => onToggle(opt)}
                  className={cn(
                    "text-xs px-3 py-1.5 rounded-xl border backdrop-blur-sm transition-all duration-150",
                    active
                      ? accent === "emerald"
                        ? "text-emerald-300 border-emerald-400/35 bg-emerald-400/10"
                        : "text-rose-300 border-rose-400/35 bg-rose-400/10"
                      : "text-muted-foreground/70 border-white/8 bg-white/4 hover:border-white/15 hover:text-foreground/80"
                  )}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2">
            <button
              onClick={onCancel}
              className="text-xs px-4 py-2 rounded-xl border border-white/8 bg-white/4 text-muted-foreground/70 hover:text-foreground/80 hover:border-white/15 transition-all duration-150 backdrop-blur-sm"
            >
              Cancel
            </button>
            <button
              onClick={onSubmit}
              disabled={selected.length === 0}
              className={cn(
                "text-xs px-4 py-2 rounded-xl border transition-all duration-150 font-medium backdrop-blur-sm disabled:opacity-40 disabled:cursor-not-allowed",
                accent === "emerald"
                  ? "text-emerald-300 border-emerald-400/35 bg-emerald-400/10 hover:bg-emerald-400/18 hover:border-emerald-400/50"
                  : "text-rose-300 border-rose-400/35 bg-rose-400/10 hover:bg-rose-400/18 hover:border-rose-400/50"
              )}
            >
              Submit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
