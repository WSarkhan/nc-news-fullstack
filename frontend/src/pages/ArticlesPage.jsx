import { useCallback } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { LoadError } from "@/components/molecules/LoadError";
import { Message } from "@/components/molecules/Message";
import { PageLinks } from "@/components/molecules/PageLinks";
import { SortSelect } from "@/components/molecules/SortSelect";
import { ArticleGrid } from "@/components/organisms/ArticleGrid";
import { sortOptions } from "@/data/sortOptions";
import { useLoad } from "@/hooks/useLoad";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useScrollMemory } from "@/hooks/useScrollMemory";
import { useTopicColour } from "@/hooks/useTopicColour";
import { fetchArticles } from "@/utils/api";
import { capitalise } from "@/utils/format";

const pageSize = 12;

function ArticleList({ topic }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedSort = searchParams.get("sort");
  const sort = Object.hasOwn(sortOptions, requestedSort) ? requestedSort : "newest";
  const requestedPage = searchParams.get("page") ?? "";
  const page = /^[1-9]\d{0,4}$/.test(requestedPage) ? Number(requestedPage) : 1;
  const heading = topic ? capitalise(topic) : "All articles";

  const load = useCallback(() => {
    const { sort_by, order } = sortOptions[sort];
    return fetchArticles({ sort_by, order, limit: pageSize, page, topic });
  }, [topic, sort, page]);
  const { data, error, isLoading, retry } = useLoad(load);
  usePageTitle(heading);
  useTopicColour(topic);
  useScrollMemory(Boolean(data));

  const getSearch = (nextPage) => {
    const next = new URLSearchParams(searchParams);
    next.set("page", nextPage);
    return `?${next}`;
  };

  if (error?.status === 404) return <Message title="Topic not found">{error.message}</Message>;
  if (data && !data.articles.length && !isLoading) {
    return <Message title="No articles here">There&apos;s nothing on this page yet.</Message>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 className="text-4xl tracking-tight text-topic">{heading}</h1>
        <SortSelect
          options={sortOptions}
          value={sort}
          onChange={(value) => setSearchParams({ sort: value }, { replace: true })}
        />
      </div>
      {error ? (
        <LoadError error={error} onRetry={retry} />
      ) : (
        <>
          <ArticleGrid articles={data?.articles} isLoading={isLoading} showTopic={!topic} />
          {data && <PageLinks page={page} pageCount={Math.ceil(data.total_count / pageSize)} getSearch={getSearch} />}
        </>
      )}
    </div>
  );
}

// The key starts each topic fresh, so one topic's articles never show under another's heading.
export function ArticlesPage() {
  const { topic } = useParams();
  return <ArticleList key={topic} topic={topic} />;
}
