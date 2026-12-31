import { useEffect } from "react";

// Gives the whole page, header included, the topic's colour while it is open.
export function useTopicColour(topic) {
  useEffect(() => {
    if (!topic) return;
    const root = document.documentElement;
    root.dataset.topic = topic;
    return () => {
      delete root.dataset.topic;
    };
  }, [topic]);
}
