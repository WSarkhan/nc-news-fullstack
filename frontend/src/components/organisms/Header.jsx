import { PenLine } from "lucide-react";
import { Link } from "react-router-dom";
import { Container } from "@/components/atoms/Container";
import { ThemeSwitch } from "@/components/atoms/ThemeSwitch";
import { Button } from "@/components/atoms/ui/button";
import { UserAvatar } from "@/components/atoms/UserAvatar";
import { Wordmark } from "@/components/atoms/Wordmark";
import { TopicNav } from "@/components/molecules/TopicNav";
import { useSite } from "@/context/SiteContext";

export function Header() {
  const { topics, user } = useSite();

  return (
    <header className="border-b-4 border-topic transition-colors">
      <Container className="flex flex-wrap items-center gap-x-4 pt-3 lg:gap-x-10">
        <Wordmark />
        <TopicNav
          topics={topics ?? []}
          className="order-last w-full justify-between lg:order-none lg:w-auto lg:self-end"
        />
        <div className="ml-auto flex items-center gap-1">
          <Button asChild variant="ghost" title="Write an article">
            <Link to="/articles/new">
              <PenLine aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Write</span>
            </Link>
          </Button>
          <ThemeSwitch />
          <Button asChild variant="ghost" className="px-1.5" title="Switch user">
            <Link to="/users">
              <UserAvatar username={user.username} src={user.avatar_url} />
              <span className="sr-only sm:not-sr-only">{user.username}</span>
            </Link>
          </Button>
        </div>
      </Container>
    </header>
  );
}
