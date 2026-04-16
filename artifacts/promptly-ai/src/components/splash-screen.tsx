import { useEffect, useState } from "react";
import splashLogo from "@assets/1776355107023_1776358892963.jpg";

interface SplashScreenProps {
  onComplete: () => void;
}

type Phase = "fadeIn" | "orbit" | "blink" | "glow";

const PARTICLES = [
  { angle: 30,  r: 130, delay: "0s",    size: 5 },
  { angle: 110, r: 120, delay: "0.3s",  size: 4 },
  { angle: 190, r: 135, delay: "0.6s",  size: 6 },
  { angle: 270, r: 125, delay: "0.15s", size: 4 },
  { angle: 340, r: 130, delay: "0.45s", size: 5 },
  { angle: 60,  r: 110, delay: "0.9s",  size: 3 },
  { angle: 150, r: 140, delay: "0.75s", size: 4 },
  { angle: 230, r: 115, delay: "1.1s",  size: 3 },
];

function toXY(angleDeg: number, r: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: Math.cos(rad) * r, y: Math.sin(rad) * r };
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const [phase, setPhase] = useState<Phase>("fadeIn");
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("orbit"), 1500);
    const t2 = setTimeout(() => setPhase("blink"), 3500);
    const t3 = setTimeout(() => setPhase("glow"),  4500);
    const t4 = setTimeout(() => setIsExiting(true), 6000);
    const t5 = setTimeout(onComplete, 6750);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); clearTimeout(t5); };
  }, [onComplete]);

  const showOrbit   = phase === "orbit" || phase === "blink";
  const showGlow    = phase === "glow";
  const eyeOpen     = phase === "glow";
  const blinking    = phase === "blink";
  const showTagline = phase === "glow";

  return (
    <>
      <style>{`
        @keyframes splashLogoIn {
          from { opacity: 0; transform: scale(0.85); }
          to   { opacity: 1; transform: scale(1); }
        }
        @keyframes orbitSpin1 {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes orbitSpin2 {
          from { transform: rotate(0deg); }
          to   { transform: rotate(-360deg); }
        }
        @keyframes particleTwinkle {
          0%, 100% { opacity: 0; transform: scale(0.4); }
          50%      { opacity: 1; transform: scale(1.3); }
        }
        @keyframes eyelidOpenTop {
          from { transform: scaleY(1); }
          to   { transform: scaleY(0); }
        }
        @keyframes eyelidOpenBottom {
          from { transform: scaleY(1); }
          to   { transform: scaleY(0); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.25; transform: scale(0.88); }
          50%      { opacity: 0.75; transform: scale(1.18); }
        }
        @keyframes taglineFade {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .splash-logo-in {
          animation: splashLogoIn 1.5s cubic-bezier(0.22,1,0.36,1) forwards;
        }
        .orbit-spinner-1 {
          animation: orbitSpin1 1.1s linear infinite;
        }
        .orbit-spinner-2 {
          animation: orbitSpin2 1.7s linear infinite;
        }
        .particle-twinkle {
          animation: particleTwinkle 0.9s ease-in-out infinite;
        }
        .eyelid-top-open {
          animation: eyelidOpenTop 1s cubic-bezier(0.4,0,0.2,1) forwards;
          transform-origin: center bottom;
        }
        .eyelid-bottom-open {
          animation: eyelidOpenBottom 1s cubic-bezier(0.4,0,0.2,1) forwards;
          transform-origin: center top;
        }
        .pulse-glow-ring {
          animation: pulseGlow 1.3s ease-in-out infinite;
        }
        .tagline-in {
          animation: taglineFade 0.9s ease-out forwards;
        }
      `}</style>

      {/* Full-screen dark backdrop */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 99999,
          background: "#020e26",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          opacity: isExiting ? 0 : 1,
          transition: isExiting ? "opacity 0.75s cubic-bezier(0.4,0,0.2,1)" : "none",
        }}
      >
        {/* Centered logo + orbit group */}
        <div className="splash-logo-in" style={{ position: "relative", width: 210, height: 210 }}>

          {/* Pulsating outer glow — glow phase only */}
          {showGlow && (
            <div
              className="pulse-glow-ring"
              style={{
                position: "absolute",
                inset: -55,
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(30,120,255,0.55) 0%, rgba(10,70,200,0.25) 45%, transparent 70%)",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Orbiting ring 1 — fast blue orb */}
          {showOrbit && (
            <div
              className="orbit-spinner-1"
              style={{
                position: "absolute",
                inset: -34,
                borderRadius: "50%",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: -2,
                  transform: "translateY(-50%)",
                  width: 13,
                  height: 13,
                  borderRadius: "50%",
                  background: "#5ab5ff",
                  boxShadow:
                    "0 0 10px 5px rgba(90,181,255,0.85), 0 0 22px 10px rgba(30,120,255,0.5)",
                }}
              />
            </div>
          )}

          {/* Orbiting ring 2 — counter-rotating smaller orb */}
          {showOrbit && (
            <div
              className="orbit-spinner-2"
              style={{
                position: "absolute",
                inset: -22,
                borderRadius: "50%",
                pointerEvents: "none",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: -4,
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  background: "#9dd8ff",
                  boxShadow:
                    "0 0 7px 4px rgba(157,216,255,0.9), 0 0 14px 7px rgba(50,140,255,0.55)",
                }}
              />
            </div>
          )}

          {/* Glowing particles — orbit phase */}
          {showOrbit &&
            PARTICLES.map((p, i) => {
              const { x, y } = toXY(p.angle, p.r);
              return (
                <div
                  key={i}
                  className="particle-twinkle"
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    marginTop: y - p.size / 2,
                    marginLeft: x - p.size / 2,
                    width: p.size,
                    height: p.size,
                    borderRadius: "50%",
                    background: "#7ecfff",
                    boxShadow: `0 0 6px 3px rgba(126,207,255,0.8)`,
                    animationDelay: p.delay,
                    pointerEvents: "none",
                  }}
                />
              );
            })}

          {/* Logo image */}
          <img
            src={splashLogo}
            alt="Promptly.AI logo"
            style={{
              width: 210,
              height: 210,
              objectFit: "cover",
              borderRadius: "50%",
              display: "block",
              position: "relative",
              zIndex: 2,
            }}
          />

          {/* Eyelid overlay — hidden only when fully open (glow phase) */}
          {!eyeOpen && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 3,
                borderRadius: "50%",
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              {/* Top eyelid */}
              <div
                className={blinking ? "eyelid-top-open" : undefined}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: "52%",
                  background: "linear-gradient(to bottom, #010c20 70%, #051530)",
                  transformOrigin: "center bottom",
                }}
              />
              {/* Bottom eyelid */}
              <div
                className={blinking ? "eyelid-bottom-open" : undefined}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: "52%",
                  background: "linear-gradient(to top, #010c20 70%, #051530)",
                  transformOrigin: "center top",
                }}
              />
            </div>
          )}
        </div>

        {/* Tagline — glow phase only, anchored near bottom */}
        {showTagline && (
          <div
            className="tagline-in"
            style={{
              position: "absolute",
              bottom: "14%",
              fontSize: 13.5,
              fontWeight: 400,
              letterSpacing: "0.07em",
              color: "rgba(140,196,255,0.7)",
              fontFamily: "system-ui, -apple-system, sans-serif",
              textAlign: "center",
              userSelect: "none",
            }}
          >
            Powering the next generation of AI Art
          </div>
        )}
      </div>
    </>
  );
}
