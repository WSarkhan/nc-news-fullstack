import { Link } from "react-router-dom";
import { capitalise, formatDate, plural } from "../utils/format";

export const ArticleCard = ({ article, lead = false }) => (
  <li className={lead ? "card card-lead" : "card"} data-topic={article.topic}>
    <img src={article.article_img_url} alt="" loading={lead ? "eager" : "lazy"} />
    <div className="card-text">
      <p className="topic-label">{capitalise(article.topic)}</p>
      <h2>
        <Link to={`/articles/${article.article_id}`}>{article.title}</Link>
      </h2>
      <p className="meta">
        <span>{article.author}</span>
        <span>{formatDate(article.created_at)}</span>
      </p>
      <p className="meta">
        <span>{plural(article.votes, "vote")}</span>
        <span>{plural(article.comment_count, "comment")}</span>
      </p>
    </div>
  </li>
);
