import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { ArticleForm } from "@/components/organisms/ArticleForm";
import { useSite } from "@/context/SiteContext";
import { useNavigateIfStillHere } from "@/hooks/useNavigateIfStillHere";
import { usePageTitle } from "@/hooks/usePageTitle";

export function WriteArticlePage() {
  const { topics, loadTopics, user } = useSite();
  const navigate = useNavigateIfStillHere();
  usePageTitle("Write an article");

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl tracking-tight">Write an article</h1>
        <p className="text-muted-foreground">It will be published as {user.username}.</p>
      </div>
      {topics?.length === 0 && (
        <div className="grid justify-items-start gap-4">
          <ErrorText>The topics couldn&apos;t be loaded, so you can&apos;t publish yet.</ErrorText>
          <Button onClick={loadTopics}>Try again</Button>
        </div>
      )}
      <ArticleForm
        author={user.username}
        topics={topics ?? []}
        onPublished={({ article_id }) => navigate(`/articles/${article_id}`, { replace: true })}
      />
    </div>
  );
}
