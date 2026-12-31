import { ArticleImage } from "@/components/atoms/ArticleImage";
import { Meta } from "@/components/atoms/Meta";
import { TopicLabel } from "@/components/atoms/TopicLabel";
import { UserAvatar } from "@/components/atoms/UserAvatar";
import { DeleteArticle } from "@/components/molecules/DeleteArticle";
import { VoteButtons } from "@/components/molecules/VoteButtons";
import { useSite } from "@/context/SiteContext";
import { patchArticleVotes } from "@/utils/api";
import { formatDate } from "@/utils/format";

export function ArticleView({ article }) {
  const { user, findUser } = useSite();
  return (
    <article className="space-y-8">
      <header className="space-y-4">
        <TopicLabel topic={article.topic} isLink />
        <h1 className="text-4xl leading-[1.05] tracking-tight sm:text-5xl sm:leading-[1.05]">{article.title}</h1>
        <div className="flex items-center gap-3">
          <UserAvatar username={article.author} src={findUser(article.author)?.avatar_url} />
          <Meta>
            <span className="font-medium text-foreground">{article.author}</span>
            <span>{formatDate(article.created_at)}</span>
          </Meta>
        </div>
      </header>
      <ArticleImage src={article.article_img_url} className="aspect-video" />
      <p className="text-lg leading-relaxed wrap-anywhere whitespace-pre-line">{article.body}</p>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <VoteButtons votes={article.votes} onVote={(change) => patchArticleVotes(article.article_id, change)} />
        {article.author === user.username && <DeleteArticle articleId={article.article_id} />}
      </div>
    </article>
  );
}
