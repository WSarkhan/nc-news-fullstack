import { useEffect, useState } from "react";
import { SiteContext } from "@/context/SiteContext";
import { fetchTopics, fetchUsers } from "@/utils/api";
import { readSaved, save } from "@/utils/storage";

const storageKey = "nc-news-user";
const defaultUsername = "tickle122";

export function SiteProvider({ children }) {
  const [topics, setTopics] = useState(null);
  const [users, setUsers] = useState(null);
  const [username, setUsername] = useState(() => readSaved(storageKey) ?? defaultUsername);

  useEffect(() => {
    // The site still works without these, so a failure just leaves them empty.
    fetchTopics().then(setTopics).catch(() => setTopics([]));
    fetchUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  const findUser = (name) => users?.find((user) => user.username === name);
  const user = findUser(username) ?? findUser(defaultUsername) ?? { username: defaultUsername, name: "" };

  const chooseUser = (name) => {
    setUsername(name);
    save(storageKey, name);
  };

  return <SiteContext value={{ topics, users, user, findUser, chooseUser }}>{children}</SiteContext>;
}
