import { useEffect } from "react";

export const usePageTitle = (title) => {
  useEffect(() => {
    document.title = title ? `${title} | NC News` : "NC News";
  }, [title]);
};
