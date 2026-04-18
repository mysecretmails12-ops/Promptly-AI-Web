import { Dialog, DialogContent } from "@/components/ui/dialog";

interface QuotaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isAdmin?: boolean;
}

export function QuotaModal({ open, onOpenChange, isAdmin = false }: QuotaModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm w-full p-0 border-0 bg-transparent shadow-none flex items-center justify-center">
        <div
          className="w-full rounded-2xl overflow-hidden"
          style={{
            background: "linear-gradient(145deg, #0a1628 0%, #060e1a 100%)",
            border: "1px solid rgba(255,100,80,0.25)",
            boxShadow: "0 0 60px rgba(255,80,60,0.12), 0 20px 60px rgba(0,0,0,0.6)",
          }}
        >
          {/* Top accent line */}
          <div
            className="h-[2px] w-full"
            style={{ background: "linear-gradient(90deg, transparent, #ff6b35, #ff4444, transparent)" }}
          />

          <div className="px-8 py-8 flex flex-col items-center text-center space-y-5">
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
              style={{
                background: "linear-gradient(135deg, rgba(255,107,53,0.15), rgba(255,68,68,0.1))",
                border: "1px solid rgba(255,107,53,0.2)",
                boxShadow: "0 0 24px rgba(255,107,53,0.18)",
              }}
            >
              🚀
            </div>

            {/* Heading */}
            <h2
              className="text-xl font-bold tracking-tight"
              style={{
                background: "linear-gradient(135deg, #ff9966, #ff6b35)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Daily Free Limit Reached!
            </h2>

            {/* Body */}
            <p className="text-sm text-slate-400 leading-relaxed max-w-[260px]">
              Please come back tomorrow or try again later.
            </p>

            {/* Reset indicator */}
            <div
              className="flex items-center gap-2 px-4 py-2 rounded-xl"
              style={{ background: "rgba(255,107,53,0.08)", border: "1px solid rgba(255,107,53,0.15)" }}
            >
              <span className="text-sm">⏰</span>
              <span className="text-xs text-orange-300/80 font-medium">Resets daily at midnight UTC</span>
            </div>

            {isAdmin && (
              <div
                className="w-full px-4 py-3 rounded-xl text-left"
                style={{ background: "rgba(0,200,255,0.06)", border: "1px solid rgba(0,200,255,0.15)" }}
              >
                <p className="text-[11px] text-cyan-400 font-semibold uppercase tracking-wider mb-1">Admin</p>
                <p className="text-xs text-slate-400">
                  Quota exhausted. Add more API keys in Master Control to restore generation via key rotation.
                </p>
              </div>
            )}

            {/* Dismiss */}
            <button
              onClick={() => onOpenChange(false)}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-slate-300 transition-all duration-200 hover:bg-white/10"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              Got it, I'll be back tomorrow
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
