import { ArticleCard } from "@/components/molecules/ArticleCard";

export function TopStories({ articles }) {
  const [lead, ...others] = articles;
  return (
    <section aria-label="Top stories" className="grid gap-x-10 gap-y-8 lg:grid-cols-[2fr_1fr]">
      <ul>
        <ArticleCard article={lead} variant="lead" />
      </ul>
      <ul className="grid content-start gap-6 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
        {others.map((article) => (
          <ArticleCard key={article.article_id} article={article} variant="compact" />
        ))}
      </ul>
    </section>
  );
}
