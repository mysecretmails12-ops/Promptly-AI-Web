import { useState, useEffect, useRef } from "react";

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 4);
}

function getNextCount(current: number): number {
  const rand = Math.random();
  let delta: number;

  if (current >= 1780) {
    delta = -(Math.floor(Math.random() * 120) + 30);
  } else if (current <= 560) {
    delta = Math.floor(Math.random() * 180) + 60;
  } else if (rand < 0.62) {
    delta = Math.floor(Math.random() * 260) + 40;
  } else if (rand < 0.82) {
    delta = -(Math.floor(Math.random() * 60) + 8);
  } else {
    delta = -(Math.floor(Math.random() * 130) + 40);
  }

  return Math.max(500, Math.min(1850, current + delta));
}

export function LiveCounter() {
  const [displayed, setDisplayed] = useState(() =>
    Math.floor(Math.random() * 600) + 700
  );
  const animFrameRef = useRef<number | null>(null);
  const currentRef = useRef(displayed);

  useEffect(() => {
    currentRef.current = displayed;
  }, [displayed]);

  useEffect(() => {
    function animateTo(target: number) {
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);

      const start = currentRef.current;
      const diff = target - start;
      const duration = Math.min(900, Math.abs(diff) * 2.5 + 300);
      const startTime = performance.now();

      function step(now: number) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOut(progress);
        const next = Math.round(start + diff * eased);
        setDisplayed(next);
        currentRef.current = next;
        if (progress < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        }
      }

      animFrameRef.current = requestAnimationFrame(step);
    }

    const schedule = () => {
      const delay = 3000 + Math.random() * 1200;
      return setTimeout(() => {
        const next = getNextCount(currentRef.current);
        animateTo(next);
        timeoutRef.current = schedule();
      }, delay);
    };

    const timeoutRef = { current: schedule() };

    return () => {
      clearTimeout(timeoutRef.current);
      if (animFrameRef.current !== null) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return (
    <div className="flex items-center gap-2">
      {/* Pulsing LIVE dot */}
      <span className="relative flex items-center justify-center w-2.5 h-2.5">
        <span
          className="absolute inline-flex rounded-full bg-green-400 opacity-75"
          style={{
            width: "100%",
            height: "100%",
            animation: "livePing 1.4s cubic-bezier(0,0,0.2,1) infinite",
          }}
        />
        <span className="relative inline-flex rounded-full bg-green-400 w-2 h-2" />
      </span>

      <style>{`
        @keyframes livePing {
          0%   { transform: scale(1);   opacity: 0.75; }
          70%  { transform: scale(2.2); opacity: 0; }
          100% { transform: scale(2.2); opacity: 0; }
        }
      `}</style>

      <span className="text-[11px] font-semibold text-green-400 uppercase tracking-widest leading-none">
        LIVE
      </span>

      <OdometerNumber value={displayed} />

      <span className="text-[11px] text-slate-400 leading-none">
        users online
      </span>
    </div>
  );
}

function OdometerNumber({ value }: { value: number }) {
  const digits = String(value).padStart(4, " ");

  return (
    <span className="inline-flex items-center gap-[1px] font-mono font-bold text-sm text-white tabular-nums">
      {digits.split("").map((ch, i) => (
        <OdometerDigit key={i} digit={ch} />
      ))}
    </span>
  );
}

function OdometerDigit({ digit }: { digit: string }) {
  const prevRef = useRef(digit);
  const [animKey, setAnimKey] = useState(0);
  const [direction, setDirection] = useState<"up" | "down">("up");

  useEffect(() => {
    if (digit !== prevRef.current) {
      const prev = parseInt(prevRef.current, 10);
      const curr = parseInt(digit, 10);
      setDirection(isNaN(prev) || isNaN(curr) || curr > prev ? "up" : "down");
      setAnimKey(k => k + 1);
      prevRef.current = digit;
    }
  }, [digit]);

  if (digit === " ") return <span className="w-[8px]" />;

  return (
    <span
      className="relative overflow-hidden inline-block"
      style={{ width: "10px", height: "18px", lineHeight: "18px" }}
    >
      <span
        key={animKey}
        style={{
          display: "block",
          animation: animKey === 0
            ? "none"
            : direction === "up"
              ? "digitRollUp 0.35s cubic-bezier(0.4,0,0.2,1) forwards"
              : "digitRollDown 0.35s cubic-bezier(0.4,0,0.2,1) forwards",
        }}
      >
        {digit}
      </span>
      <style>{`
        @keyframes digitRollUp {
          from { transform: translateY(100%); opacity: 0; }
          to   { transform: translateY(0);    opacity: 1; }
        }
        @keyframes digitRollDown {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0);     opacity: 1; }
        }
      `}</style>
    </span>
  );
}
