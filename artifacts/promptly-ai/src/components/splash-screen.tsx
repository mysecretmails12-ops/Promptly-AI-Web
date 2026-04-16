import { useEffect, useState } from "react";
import splashLogo from "@assets/image_1775135553829_1776327883818.jpeg";

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const exitTimer = setTimeout(() => setIsExiting(true), 3000);
    return () => clearTimeout(exitTimer);
  }, []);

  useEffect(() => {
    if (!isExiting) return;
    const doneTimer = setTimeout(onComplete, 750);
    return () => clearTimeout(doneTimer);
  }, [isExiting, onComplete]);

  return (
    <>
      <style>{`
        @keyframes splashFadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes heartbeatGlow {
          0%, 100% { opacity: 0.18; transform: scale(0.85); }
          50%       { opacity: 0.55; transform: scale(1.05); }
        }

        .splash-logo    { animation: splashFadeIn 0.65s cubic-bezier(0.22,1,0.36,1) 0.1s both; }
        .splash-name    { animation: splashFadeIn 0.65s cubic-bezier(0.22,1,0.36,1) 0.75s both; }
        .splash-tagline { animation: splashFadeIn 0.65s cubic-bezier(0.22,1,0.36,1) 1.35s both; }
        .splash-glow    { animation: heartbeatGlow 1.8s ease-in-out 1.4s infinite; }
      `}</style>

      {/* Full-screen backdrop */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          background: "radial-gradient(ellipse at 50% 45%, #06112b 0%, #020914 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {/* Single group — moves as one unit on exit */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            willChange: "transform, opacity",
            transform: isExiting ? "translateY(-72px)" : "translateY(0)",
            opacity: isExiting ? 0 : 1,
            transition: isExiting
              ? "transform 0.75s cubic-bezier(0.4,0,0.2,1), opacity 0.75s cubic-bezier(0.4,0,0.2,1)"
              : "none",
          }}
        >
          {/* Logo with contained heartbeat glow */}
          <div
            className="splash-logo"
            style={{ position: "relative", width: 148, height: 148, borderRadius: 28 }}
          >
            {/* Overflow container clips glow strictly inside the logo bounds */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 28,
                overflow: "hidden",
              }}
            >
              <div
                className="splash-glow"
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(circle at 50% 52%, rgba(0,140,255,0.9) 0%, rgba(0,80,220,0.6) 35%, transparent 70%)",
                  pointerEvents: "none",
                  borderRadius: 28,
                }}
              />
            </div>

            {/* Logo image on top */}
            <img
              src={splashLogo}
              alt="Promptly.AI"
              style={{
                position: "relative",
                width: 148,
                height: 148,
                objectFit: "cover",
                borderRadius: 28,
                display: "block",
              }}
            />
          </div>

          {/* App name — 24px below logo */}
          <div
            className="splash-name"
            style={{
              marginTop: 24,
              fontSize: 36,
              fontWeight: 800,
              letterSpacing: "-0.02em",
              color: "transparent",
              backgroundImage: "linear-gradient(135deg, #ffffff 30%, #7ec8ff 100%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              fontFamily: "system-ui, -apple-system, sans-serif",
              lineHeight: 1,
            }}
          >
            Promptly.AI
          </div>

          {/* Tagline — 12px below name */}
          <div
            className="splash-tagline"
            style={{
              marginTop: 12,
              fontSize: 13,
              fontWeight: 400,
              letterSpacing: "0.04em",
              color: "rgba(150,190,255,0.65)",
              fontFamily: "system-ui, -apple-system, sans-serif",
              lineHeight: 1,
            }}
          >
            Powering the next generation of AI Art
          </div>
        </div>
      </div>
    </>
  );
}
