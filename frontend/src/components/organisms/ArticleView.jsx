import { ArticleImage } from "@/components/atoms/ArticleImage";
import { Meta } from "@/components/atoms/Meta";
import { TopicLabel } from "@/components/atoms/TopicLabel";
import { VoteButtons } from "@/components/molecules/VoteButtons";
import { formatDate } from "@/utils/format";

export function ArticleView({ article }) {
  return (
    <article className="space-y-8">
      <header className="space-y-3">
        <TopicLabel topic={article.topic} isLink />
        <h1 className="text-4xl leading-[1.05] tracking-tight sm:text-5xl sm:leading-[1.05]">{article.title}</h1>
        <Meta>
          <span>{article.author}</span>
          <span>{formatDate(article.created_at)}</span>
        </Meta>
      </header>
      <ArticleImage src={article.article_img_url} className="aspect-video" />
      <p className="text-lg leading-relaxed whitespace-pre-line">{article.body}</p>
      <VoteButtons articleId={article.article_id} votes={article.votes} />
    </article>
  );
}
