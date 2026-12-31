import { cn } from "cn";
import { Link } from "react-router-dom";
import { ArticleImage } from "@/components/atoms/ArticleImage";
import { Meta } from "@/components/atoms/Meta";
import { TopicLabel } from "@/components/atoms/TopicLabel";
import { formatDate, plural } from "@/utils/format";

export function ArticleCard({ article, lead = false }) {
  return (
    <li
      data-topic={article.topic}
      className={cn("group relative", lead && "col-span-full md:border-b md:pb-10")}
    >
      <div
        className={cn(
          "rounded-md ring-ring/60 ring-offset-4 group-has-focus-visible:ring-[3px]",
          lead && "md:grid md:grid-cols-[3fr_2fr] md:items-center md:gap-8"
        )}
      >
        <ArticleImage
          src={article.article_img_url}
          loading={lead ? "eager" : "lazy"}
          className={cn("aspect-3/2", lead && "md:aspect-video")}
        />
        <div className={cn("space-y-1.5 pt-3", lead && "md:pt-0")}>
          <TopicLabel topic={article.topic} />
          <h2
            className={cn(
              "text-xl leading-tight",
              lead && "md:text-4xl md:leading-[1.05] md:tracking-tight lg:text-5xl lg:leading-[1.05]"
            )}
          >
            {/* The ::after makes the whole card clickable, and the card shows the focus ring. */}
            <Link
              to={`/articles/${article.article_id}`}
              className="transition-colors group-hover:text-topic after:absolute after:inset-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              {article.title}
            </Link>
          </h2>
          <div>
            <Meta>
              <span>{article.author}</span>
              <span>{formatDate(article.created_at)}</span>
            </Meta>
            <Meta>
              <span>{plural(article.votes, "vote")}</span>
              <span>{plural(article.comment_count, "comment")}</span>
            </Meta>
          </div>
        </div>
      </div>
    </li>
  );
}
