import React, { useState, useEffect } from "react";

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
