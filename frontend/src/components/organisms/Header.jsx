import { useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Container } from "@/components/atoms/Container";
import { UserAvatar } from "@/components/atoms/UserAvatar";
import { Wordmark } from "@/components/atoms/Wordmark";
import { TopicNav } from "@/components/molecules/TopicNav";
import { UserContext } from "@/context/UserContext";
import { fetchTopics } from "@/utils/api";

export function Header() {
  const user = useContext(UserContext);
  const { pathname } = useLocation();
  const [topics, setTopics] = useState([]);

  useEffect(() => {
    // Without topics the site still works, so a failure just leaves "All".
    fetchTopics().then(setTopics).catch(() => {});
  }, []);

  return (
    <header className="border-b-4 border-topic transition-colors" data-topic={pathname.split("/")[1]}>
      <Container className="flex flex-wrap items-center gap-x-10 pt-3">
        <Wordmark />
        <TopicNav
          topics={topics}
          className="order-last w-full justify-between sm:order-none sm:w-auto sm:self-end"
        />
        <div className="ml-auto flex items-center gap-2 text-sm">
          <UserAvatar username={user.username} src={user.avatar_url} />
          {user.username}
        </div>
      </Container>
    </header>
  );
}
