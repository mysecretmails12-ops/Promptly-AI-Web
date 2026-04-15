import React, { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { signInWithGoogle } from "@/lib/firebase";

interface GoogleSignInModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function GoogleSignInModal({ open, onOpenChange, onSuccess }: GoogleSignInModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
      onOpenChange(false);
      onSuccess?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Sign-in failed. Please try again.";
      if (!msg.includes("popup-closed")) {
        setError("Sign-in failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm w-full p-0 border-0 bg-transparent shadow-none flex items-center justify-center">
        <div
          className="w-full rounded-2xl overflow-hidden"
          style={{
            background: "linear-gradient(145deg, #0a1628 0%, #060e1a 100%)",
            border: "1px solid rgba(0,200,255,0.2)",
            boxShadow: "0 0 60px rgba(0,150,255,0.15), 0 20px 60px rgba(0,0,0,0.6)",
          }}
        >
          {/* Top accent line */}
          <div
            className="h-[2px] w-full"
            style={{ background: "linear-gradient(90deg, transparent, #00c8ff, #3b82f6, transparent)" }}
          />

          <div className="px-8 py-8 flex flex-col items-center text-center space-y-6">
            {/* Icon */}
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{
                background: "linear-gradient(135deg, rgba(0,200,255,0.15), rgba(59,130,246,0.1))",
                border: "1px solid rgba(0,200,255,0.25)",
                boxShadow: "0 0 20px rgba(0,200,255,0.2)",
              }}
            >
              <svg width="32" height="32" viewBox="0 0 100 60" fill="none">
                <path d="M3 30 C20 5, 80 5, 97 30 C80 55, 20 55, 3 30 Z" stroke="url(#mg)" strokeWidth="3" fill="rgba(0,10,30,0.8)" />
                <circle cx="50" cy="30" r="10" fill="url(#mg2)" />
                <circle cx="50" cy="30" r="4" fill="white" opacity="0.9" />
                <defs>
                  <linearGradient id="mg" x1="0" y1="0" x2="100" y2="60" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#00c8ff" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                  <linearGradient id="mg2" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
              </svg>
            </div>

            {/* Text */}
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Sign in to Generate
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed max-w-[240px]">
                Create your free account to unlock AI prompt generation with Promptly.AI
              </p>
            </div>

            {/* Google Sign-In Button */}
            <button
              onClick={handleSignIn}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: loading
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.15)",
                color: "white",
                backdropFilter: "blur(10px)",
              }}
              onMouseEnter={e => {
                if (!loading) (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.15)";
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.1)";
              }}
            >
              {loading ? (
                <svg className="animate-spin w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
              )}
              {loading ? "Signing in…" : "Continue with Google"}
            </button>

            {/* Error */}
            {error && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 w-full text-center">
                {error}
              </p>
            )}

            {/* Footer note */}
            <p className="text-[11px] text-slate-600 leading-relaxed">
              By signing in, you agree to our Terms of Service.
              <br />Promptly AI Systems — Free to use.
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
