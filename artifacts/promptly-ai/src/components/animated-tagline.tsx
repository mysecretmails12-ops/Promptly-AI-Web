import { useState, useEffect } from "react";

const TAGLINES = [
  "Craft production-ready AI prompts for photos and videos in seconds",
  "Bring Your Imagination to Life",
  "Create Your Own Imaginary World",
  "Where Ideas Become Reality",
  "Your Imagination Our Prompts",
];

export function AnimatedTagline() {
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const showTimer = setTimeout(() => {
      setVisible(false);
    }, 3000);

    return () => clearTimeout(showTimer);
  }, [index]);

  useEffect(() => {
    if (!visible) {
      const nextTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % TAGLINES.length);
        setVisible(true);
      }, 500);
      return () => clearTimeout(nextTimer);
    }
  }, [visible]);

  return (
    <p
      className="text-muted-foreground max-w-md mx-auto text-sm md:text-base transition-all duration-500 min-h-[1.5rem]"
      style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(6px)" }}
    >
      {TAGLINES[index]}
    </p>
  );
}
