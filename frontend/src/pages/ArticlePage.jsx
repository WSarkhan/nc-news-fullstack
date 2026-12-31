import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Comments } from "../components/Comments";
import { Message } from "../components/Message";
import { VoteButtons } from "../components/VoteButtons";
import { fetchArticle, getErrorMessage } from "../utils/api";
import { capitalise, formatDate } from "../utils/format";
import { usePageTitle } from "../utils/usePageTitle";

export const ArticlePage = () => {
  const { articleId } = useParams();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState(null);
  usePageTitle(article?.title);

  useEffect(() => {
    fetchArticle(articleId)
      .then(setArticle)
      .catch((err) => setError(getErrorMessage(err)));
  }, [articleId]);

  if (error) return <Message title="We couldn't load this article">{error}</Message>;
  if (!article) return <p className="status">Loading article…</p>;

  return (
    <article className="article" data-topic={article.topic}>
      <Link to={`/${article.topic}`} className="topic-label">
        {capitalise(article.topic)}
      </Link>
      <h1>{article.title}</h1>
      <p className="meta">
        <span>{article.author}</span>
        <span>{formatDate(article.created_at)}</span>
      </p>
      <img src={article.article_img_url} alt="" />
      <p className="article-body">{article.body}</p>
      <VoteButtons articleId={articleId} votes={article.votes} />
      <Comments articleId={articleId} />
    </article>
  );
};
