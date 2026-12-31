import { useLayoutEffect, useState, useSyncExternalStore } from "react";
import { readSaved, save } from "@/utils/storage";

const storageKey = "nc-news-theme";
const getDarkQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

const subscribeToDevice = (onChange) => {
  const query = getDarkQuery();
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

const readTheme = () => {
  const saved = readSaved(storageKey);
  return saved === "light" || saved === "dark" ? saved : null;
};

// Follows the device until someone chooses. index.html does the same before the page is drawn.
export function useTheme() {
  const deviceIsDark = useSyncExternalStore(subscribeToDevice, () => getDarkQuery().matches);
  const [chosen, setChosen] = useState(readTheme);
  const isDark = chosen ? chosen === "dark" : deviceIsDark;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, [isDark]);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    setChosen(next);
    save(storageKey, next);
  };

  return { isDark, toggleTheme };
}
