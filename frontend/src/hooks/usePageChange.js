import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Starts new pages at the top and moves focus there, which also tells screen
// readers that the page has changed. Back and changes to the sort are left alone.
export function usePageChange(mainRef) {
  const { pathname, search } = useLocation();
  const navigationType = useNavigationType();
  const previousPath = useRef(pathname);

  useEffect(() => {
    const isSamePath = previousPath.current === pathname;
    previousPath.current = pathname;
    if (navigationType === "POP" || (navigationType === "REPLACE" && isSamePath)) return;
    window.scrollTo(0, 0);
    mainRef.current.focus({ preventScroll: true });
  }, [pathname, search, navigationType, mainRef]);
}
