import { cn } from "cn";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { ArticleCard } from "@/components/molecules/ArticleCard";

const gridStyles = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-x-7 gap-y-10";

// Shows placeholders until there are articles. The first article is the lead story.
export function ArticleGrid({ articles, isLoading }) {
  if (!articles) {
    return (
      <div role="status" aria-label="Loading articles" className={gridStyles}>
        <Skeleton className="col-span-full aspect-3/2 md:aspect-3/1" />
        {["a", "b", "c", "d"].map((key) => (
          <Skeleton key={key} className="aspect-square" />
        ))}
      </div>
    );
  }

  return (
    <ul aria-busy={isLoading} className={cn(gridStyles, "transition-opacity", isLoading && "opacity-50")}>
      {articles.map((article, index) => (
        <ArticleCard key={article.article_id} article={article} lead={index === 0} />
      ))}
    </ul>
  );
}
