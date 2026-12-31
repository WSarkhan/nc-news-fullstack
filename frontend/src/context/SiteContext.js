import { createContext, useContext } from "react";

export const SiteContext = createContext(null);

// The topics, the users, and who is using the site. Topics are null while loading.
export const useSite = () => useContext(SiteContext);
