import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { Message } from "@/components/molecules/Message";
import { SortSelect } from "@/components/molecules/SortSelect";
import { ArticleGrid } from "@/components/organisms/ArticleGrid";
import { sortOptions } from "@/data/sortOptions";
import { usePageTitle } from "@/hooks/usePageTitle";
import { fetchArticles, getErrorMessage } from "@/utils/api";
import { capitalise } from "@/utils/format";

function TopicFeed({ topic }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState(null);
  const [error, setError] = useState(null);

  const requestedSort = searchParams.get("sort");
  const sort = Object.hasOwn(sortOptions, requestedSort) ? requestedSort : "newest";
  const heading = topic ? capitalise(topic) : "All articles";
  usePageTitle(topic && heading);

  useEffect(() => {
    // If the sort changes again before this answer arrives, ignore it.
    let isCurrent = true;
    fetchArticles(topic, sortOptions[sort])
      .then((data) => {
        if (!isCurrent) return;
        setArticles(data);
        setError(null);
      })
      .catch((err) => isCurrent && setError(getErrorMessage(err)));
    return () => {
      isCurrent = false;
    };
  }, [topic, sort]);

  if (error) return <Message title="We couldn't load these articles">{error}</Message>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <h1 className="text-2xl">{heading}</h1>
        <SortSelect value={sort} onChange={(value) => setSearchParams({ sort: value }, { replace: true })} />
      </div>
      <ArticleGrid articles={articles} />
    </div>
  );
}

// The key starts each topic fresh, so one topic's articles never show under another's heading.
export function HomePage() {
  const { topic } = useParams();
  return <TopicFeed key={topic} topic={topic} />;
}
