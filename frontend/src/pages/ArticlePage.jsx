import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { Message } from "@/components/molecules/Message";
import { ArticleView } from "@/components/organisms/ArticleView";
import { CommentSection } from "@/components/organisms/CommentSection";
import { usePageTitle } from "@/hooks/usePageTitle";
import { fetchArticle, getErrorMessage } from "@/utils/api";

function LoadedArticle({ articleId }) {
  const [article, setArticle] = useState(null);
  const [error, setError] = useState(null);
  usePageTitle(article?.title);

  useEffect(() => {
    fetchArticle(articleId)
      .then(setArticle)
      .catch((err) => setError(getErrorMessage(err)));
  }, [articleId]);

  if (error) return <Message title="We couldn't load this article">{error}</Message>;
  if (!article) {
    return (
      <div role="status" aria-label="Loading article" className="mx-auto max-w-2xl space-y-6">
        <Skeleton className="h-24" />
        <Skeleton className="aspect-video" />
      </div>
    );
  }

  return (
    <div data-topic={article.topic} className="mx-auto max-w-2xl space-y-8">
      <ArticleView article={article} />
      <CommentSection articleId={articleId} />
    </div>
  );
}

// The key starts each article fresh, so votes and errors never carry over to the next one.
export function ArticlePage() {
  const { articleId } = useParams();
  return <LoadedArticle key={articleId} articleId={articleId} />;
}
