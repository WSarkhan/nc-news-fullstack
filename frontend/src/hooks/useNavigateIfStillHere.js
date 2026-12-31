import { useCallback, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// For moving on after a request. Does nothing if you have already gone to another page.
export function useNavigateIfStillHere() {
  const navigate = useNavigate();
  const isHere = useRef(false);

  useEffect(() => {
    isHere.current = true;
    return () => {
      isHere.current = false;
    };
  }, []);

  return useCallback(
    (to, options) => {
      if (isHere.current) navigate(to, options);
    },
    [navigate]
  );
}
