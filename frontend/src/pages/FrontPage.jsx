import { useCallback } from "react";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { LoadError } from "@/components/molecules/LoadError";
import { Message } from "@/components/molecules/Message";
import { TopicSection } from "@/components/organisms/TopicSection";
import { TopStories } from "@/components/organisms/TopStories";
import { useSite } from "@/context/SiteContext";
import { useLoad } from "@/hooks/useLoad";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useScrollMemory } from "@/hooks/useScrollMemory";
import { fetchFrontPage } from "@/utils/frontPage";

function Loading() {
  return (
    <div role="status" aria-label="Loading the front page" className="grid gap-10 lg:grid-cols-[2fr_1fr]">
      <Skeleton className="aspect-video" />
      <Skeleton className="hidden lg:block" />
    </div>
  );
}

function Stories({ topics }) {
  const load = useCallback(() => fetchFrontPage(topics), [topics]);
  const { data, error, retry } = useLoad(load);
  useScrollMemory(Boolean(data));

  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!data) return <Loading />;
  if (!data.top.length) return <Message title="No news yet">Be the first to write something.</Message>;

  return (
    <div className="space-y-16">
      <h1 className="sr-only">NC News</h1>
      <TopStories articles={data.top} />
      {data.sections.map(({ topic, articles }) => (
        <TopicSection key={topic} topic={topic} articles={articles} />
      ))}
    </div>
  );
}

export function FrontPage() {
  const { topics } = useSite();
  usePageTitle();
  return topics ? <Stories topics={topics} /> : <Loading />;
}
