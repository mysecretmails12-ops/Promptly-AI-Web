import { useState, useEffect } from "react";

export interface PromptHistoryItem {
  id: string;
  originalPrompt: string;
  enhancedPrompt: string;
  type: "photo" | "video";
  timestamp: number;
}

export function usePromptHistory() {
  const [history, setHistory] = useState<PromptHistoryItem[]>(() => {
    try {
      const stored = localStorage.getItem("promptly_history");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("promptly_history", JSON.stringify(history));
  }, [history]);

  const addHistoryItem = (item: Omit<PromptHistoryItem, "id" | "timestamp">) => {
    const newItem: PromptHistoryItem = {
      ...item,
      id: Math.random().toString(36).substring(7),
      timestamp: Date.now(),
    };
    setHistory((prev) => [newItem, ...prev].slice(0, 50));
  };

  const clearHistory = () => setHistory([]);

  return { history, addHistoryItem, clearHistory };
}
