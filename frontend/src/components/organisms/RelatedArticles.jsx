import { useCallback } from "react";
import { TopicSection } from "@/components/organisms/TopicSection";
import { useLoad } from "@/hooks/useLoad";
import { fetchArticles } from "@/utils/api";
import { capitalise } from "@/utils/format";

const count = 4;

// An extra, so if it can't load it just doesn't appear.
export function RelatedArticles({ article }) {
  const { topic, article_id } = article;
  const load = useCallback(
    () => fetchArticles({ sort_by: "created_at", order: "DESC", topic, limit: count + 1 }),
    [topic]
  );
  const { data } = useLoad(load);
  const others = data?.articles.filter((other) => other.article_id !== article_id).slice(0, count);

  if (!others?.length) return null;
  return <TopicSection topic={topic} title={`More in ${capitalise(topic)}`} articles={others} />;
}
