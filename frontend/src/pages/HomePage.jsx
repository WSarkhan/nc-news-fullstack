import { useCallback } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { LoadError } from "@/components/molecules/LoadError";
import { Message } from "@/components/molecules/Message";
import { SortSelect } from "@/components/molecules/SortSelect";
import { ArticleGrid } from "@/components/organisms/ArticleGrid";
import { sortOptions } from "@/data/sortOptions";
import { useLoad } from "@/hooks/useLoad";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useScrollMemory } from "@/hooks/useScrollMemory";
import { fetchArticles } from "@/utils/api";
import { capitalise } from "@/utils/format";

function TopicFeed({ topic }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSort = searchParams.get("sort");
  const sort = Object.hasOwn(sortOptions, requestedSort) ? requestedSort : "newest";
  const heading = topic ? capitalise(topic) : "All articles";

  const load = useCallback(() => fetchArticles(topic, sortOptions[sort]), [topic, sort]);
  const { data: articles, error, isLoading, retry } = useLoad(load);
  usePageTitle(topic && heading);
  useScrollMemory(Boolean(articles));

  if (error?.status === 404) return <Message title="Topic not found">{error.message}</Message>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 className="text-2xl">{heading}</h1>
        <SortSelect value={sort} onChange={(value) => setSearchParams({ sort: value }, { replace: true })} />
      </div>
      {error ? (
        <LoadError error={error} onRetry={retry} />
      ) : (
        <ArticleGrid articles={articles} isLoading={isLoading} />
      )}
    </div>
  );
}

// The key starts each topic fresh, so one topic's articles never show under another's heading.
export function HomePage() {
  const { topic } = useParams();
  return <TopicFeed key={topic} topic={topic} />;
}
