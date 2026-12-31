import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { ArticleCard } from "../components/ArticleCard";
import { Message } from "../components/Message";
import { fetchArticles, getErrorMessage } from "../utils/api";
import { capitalise } from "../utils/format";
import { usePageTitle } from "../utils/usePageTitle";

const sortOptions = {
  newest: { label: "Newest", sort_by: "created_at", order: "DESC" },
  oldest: { label: "Oldest", sort_by: "created_at", order: "ASC" },
  votes: { label: "Most votes", sort_by: "votes", order: "DESC" },
  comments: { label: "Most comments", sort_by: "comment_count", order: "DESC" },
};

export const HomePage = () => {
  const { topic } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState(null);
  const [error, setError] = useState(null);

  const requestedSort = searchParams.get("sort");
  const sort = Object.hasOwn(sortOptions, requestedSort) ? requestedSort : "newest";
  const heading = topic ? capitalise(topic) : "All articles";
  usePageTitle(topic && heading);

  useEffect(() => {
    let isCurrent = true;
    setError(null);
    fetchArticles(topic, sortOptions[sort])
      .then((data) => isCurrent && setArticles(data))
      .catch((err) => isCurrent && setError(getErrorMessage(err)));
    return () => {
      isCurrent = false;
    };
  }, [topic, sort]);

  if (error) return <Message title="We couldn't load these articles">{error}</Message>;

  return (
    <>
      <div className="list-header">
        <h1>{heading}</h1>
        <label>
          Sort by
          <select
            value={sort}
            onChange={({ target }) => setSearchParams({ sort: target.value }, { replace: true })}
          >
            {Object.entries(sortOptions).map(([value, { label }]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {articles ? (
        <ul className="article-grid">
          {articles.map((article, index) => (
            <ArticleCard key={article.article_id} article={article} lead={index === 0} />
          ))}
        </ul>
      ) : (
        <p className="status">Loading articles…</p>
      )}
    </>
  );
};
