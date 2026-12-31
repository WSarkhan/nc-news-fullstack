import { useCallback, useEffect, useState } from "react";
import { SiteContext } from "@/context/SiteContext";
import { fetchTopics, fetchUsers } from "@/utils/api";
import { readSaved, save } from "@/utils/storage";

const storageKey = "nc-news-user";
const defaultUsername = "finnfox";

export function SiteProvider({ children }) {
  const [topics, setTopics] = useState(null);
  const [users, setUsers] = useState(null);
  const [username, setUsername] = useState(() => readSaved(storageKey) ?? defaultUsername);

  // The site still works without topics or users, so a failure just leaves them empty.
  const loadTopics = useCallback(() => fetchTopics().then(setTopics).catch(() => setTopics([])), []);

  useEffect(() => {
    loadTopics();
    fetchUsers().then(setUsers).catch(() => setUsers([]));
  }, [loadTopics]);

  const findUser = (name) => users?.find((user) => user.username === name);
  // Only fall back to the default user once we know the saved one doesn't exist.
  const user = findUser(username) ?? findUser(defaultUsername) ?? { username, name: "" };

  const chooseUser = (name) => {
    setUsername(name);
    save(storageKey, name);
  };

  return <SiteContext value={{ topics, loadTopics, users, user, findUser, chooseUser }}>{children}</SiteContext>;
}
