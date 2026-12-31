import { useCallback } from "react";
import { useParams } from "react-router-dom";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { LoadError } from "@/components/molecules/LoadError";
import { Message } from "@/components/molecules/Message";
import { ArticleView } from "@/components/organisms/ArticleView";
import { CommentSection } from "@/components/organisms/CommentSection";
import { RelatedArticles } from "@/components/organisms/RelatedArticles";
import { useLoad } from "@/hooks/useLoad";
import { usePageTitle } from "@/hooks/usePageTitle";
import { useTopicColour } from "@/hooks/useTopicColour";
import { fetchArticle } from "@/utils/api";

function LoadedArticle({ articleId }) {
  const load = useCallback(() => fetchArticle(articleId), [articleId]);
  const { data: article, error, retry } = useLoad(load);
  usePageTitle(article?.title);
  useTopicColour(article?.topic);

  if (error?.status >= 400 && error.status < 500) {
    return (
      <Message title="Article not found">
        {error.status === 404 ? error.message : "There's no article at this address."}
      </Message>
    );
  }
  if (error) return <LoadError error={error} onRetry={retry} />;
  if (!article) {
    return (
      <div role="status" aria-label="Loading article" className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-24" />
        <Skeleton className="aspect-video" />
      </div>
    );
  }

  return (
    <div className="space-y-16">
      <div className="mx-auto max-w-2xl space-y-8">
        <ArticleView article={article} />
        <CommentSection articleId={articleId} />
      </div>
      <RelatedArticles article={article} />
    </div>
  );
}

// The key starts each article fresh, so votes and errors never carry over to the next one.
export function ArticlePage() {
  const { articleId } = useParams();
  return <LoadedArticle key={articleId} articleId={articleId} />;
}
