import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const positions = new Map();

// The browser restores the scroll position on Back before the list has loaded,
// so remember it here and restore it once the list is ready.
export function useScrollMemory(isReady) {
  const { key } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (!isReady) return;
    if (navigationType === "POP" && positions.has(key)) window.scrollTo(0, positions.get(key));

    const remember = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [isReady, key, navigationType]);
}
