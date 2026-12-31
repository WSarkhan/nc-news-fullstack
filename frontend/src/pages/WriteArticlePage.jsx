import { useNavigate } from "react-router-dom";
import { ArticleForm } from "@/components/organisms/ArticleForm";
import { useSite } from "@/context/SiteContext";
import { usePageTitle } from "@/hooks/usePageTitle";

export function WriteArticlePage() {
  const { topics, user } = useSite();
  const navigate = useNavigate();
  usePageTitle("Write an article");

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl tracking-tight">Write an article</h1>
        <p className="text-muted-foreground">It will be published as {user.username}.</p>
      </div>
      <ArticleForm
        author={user.username}
        topics={topics ?? []}
        onPublished={({ article_id }) => navigate(`/articles/${article_id}`, { replace: true })}
      />
    </div>
  );
}
