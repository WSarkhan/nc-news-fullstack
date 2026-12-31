import { cn } from "cn";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { ArticleCard } from "@/components/molecules/ArticleCard";

const gridStyles = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-x-7 gap-y-10";

// Shows placeholders until there are articles.
export function ArticleGrid({ articles, isLoading = false, showTopic, heading }) {
  if (!articles) {
    return (
      <div role="status" aria-label="Loading articles" className={gridStyles}>
        {["a", "b", "c", "d", "e", "f", "g", "h"].map((key) => (
          <Skeleton key={key} className="aspect-square" />
        ))}
      </div>
    );
  }

  return (
    <ul aria-busy={isLoading} className={cn(gridStyles, "transition-opacity", isLoading && "opacity-50")}>
      {articles.map((article) => (
        <ArticleCard key={article.article_id} article={article} showTopic={showTopic} heading={heading} />
      ))}
    </ul>
  );
}
