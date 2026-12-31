import { cn } from "cn";
import { Link } from "react-router-dom";
import { ArticleImage } from "@/components/atoms/ArticleImage";
import { Meta } from "@/components/atoms/Meta";
import { TopicLabel } from "@/components/atoms/TopicLabel";
import { ArticleStats } from "@/components/molecules/ArticleStats";
import { formatDate, formatPreview } from "@/utils/format";

const variants = {
  standard: {
    image: "aspect-3/2",
    text: "pt-3",
    title: "text-xl leading-tight",
    preview: "line-clamp-2",
  },
  lead: {
    image: "aspect-3/2 sm:aspect-video",
    text: "pt-4",
    title: "text-3xl leading-[1.05] tracking-tight sm:text-4xl sm:leading-[1.05] lg:text-5xl lg:leading-[1.05]",
    preview: "line-clamp-3 max-w-prose text-base",
  },
  // A small picture beside the headline.
  compact: {
    wrapper: "grid grid-cols-[7rem_1fr] items-start gap-4 sm:grid-cols-[9rem_1fr]",
    image: "aspect-square sm:aspect-4/3",
    title: "text-lg leading-tight",
    preview: "hidden",
  },
};

export function ArticleCard({ article, variant = "standard", showTopic = true, heading: Heading = "h2" }) {
  const styles = variants[variant];
  return (
    <li data-topic={article.topic} className="group relative">
      <div
        className={cn("rounded-md ring-ring ring-offset-4 ring-offset-background group-has-focus-visible:ring-[3px]", styles.wrapper)}
      >
        <ArticleImage
          src={article.article_img_url}
          loading={variant === "standard" ? "lazy" : "eager"}
          className={styles.image}
        />
        <div className={cn("space-y-1.5", styles.text)}>
          {showTopic && <TopicLabel topic={article.topic} />}
          <Heading className={styles.title}>
            {/* The ::after makes the whole card clickable, and the card shows the focus ring. */}
            <Link
              to={`/articles/${article.article_id}`}
              className="transition-colors group-hover:text-topic after:absolute after:inset-0 focus-visible:ring-0 focus-visible:ring-offset-0"
            >
              {article.title}
            </Link>
          </Heading>
          <p className={cn("text-sm text-muted-foreground", styles.preview)}>{formatPreview(article.preview)}</p>
          <div>
            <Meta>
              <span className="font-medium text-foreground">{article.author}</span>
              <span>{formatDate(article.created_at)}</span>
            </Meta>
            <ArticleStats votes={article.votes} commentCount={article.comment_count} />
          </div>
        </div>
      </div>
    </li>
  );
}
