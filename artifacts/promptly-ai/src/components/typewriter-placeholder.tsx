import React, { useState, useEffect, useRef } from "react";

export function TypewriterPlaceholder({ 
  examples, 
  typingSpeed = 50, 
  deletingSpeed = 30, 
  pauseDuration = 2000,
  isActive = true
}: { 
  examples: string[];
  typingSpeed?: number;
  deletingSpeed?: number;
  pauseDuration?: number;
  isActive?: boolean;
}) {
  const [text, setText] = useState("");
  const [exampleIndex, setExampleIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    let timeout: ReturnType<typeof setTimeout>;

    const currentExample = examples[exampleIndex];

    if (isDeleting) {
      if (text === "") {
        setIsDeleting(false);
        setExampleIndex((prev) => (prev + 1) % examples.length);
      } else {
        timeout = setTimeout(() => {
          setText(text.slice(0, -1));
        }, deletingSpeed);
      }
    } else {
      if (text === currentExample) {
        timeout = setTimeout(() => {
          setIsDeleting(true);
        }, pauseDuration);
      } else {
        timeout = setTimeout(() => {
          setText(currentExample.slice(0, text.length + 1));
        }, typingSpeed);
      }
    }

    return () => clearTimeout(timeout);
  }, [text, isDeleting, exampleIndex, examples, isActive, typingSpeed, deletingSpeed, pauseDuration]);

  if (!isActive) return null;

  return (
    <div className="absolute inset-0 pointer-events-none p-3 text-muted-foreground/60 overflow-hidden break-words whitespace-pre-wrap font-sans text-sm">
      {text}
      <span className="animate-pulse inline-block w-[2px] h-[1em] bg-primary ml-1 align-middle" />
    </div>
  );
}

const FADE_DURATION = 350; // ms for fade out + fade in

export function FadingPlaceholder({
  phrases,
  isActive = true,
  interval = 2800,
  className = "",
}: {
  phrases: string[];
  isActive?: boolean;
  interval?: number;
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isActive) return;

    timerRef.current = setTimeout(() => {
      // Fade out
      setVisible(false);
      setTimeout(() => {
        setIndex(i => (i + 1) % phrases.length);
        // Fade back in
        setVisible(true);
      }, FADE_DURATION);
    }, interval);

    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [isActive, index, interval, phrases.length]);

  if (!isActive) return null;

  return (
    <div
      className={`absolute inset-0 pointer-events-none px-3 py-2.5 overflow-hidden font-sans text-sm ${className}`}
      style={{
        opacity: visible ? 1 : 0,
        transition: `opacity ${FADE_DURATION}ms ease-in-out`,
        color: "rgba(148,163,184,0.28)",
      }}
    >
      {phrases[index]}
    </div>
  );
}
