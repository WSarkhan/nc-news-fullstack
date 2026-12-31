import { fetchArticles } from "@/utils/api";

const topCount = 5;
const sectionCount = 4;
const newest = { sort_by: "created_at", order: "DESC" };

// The newest stories go at the top. Each topic then gets its own section, without
// repeating anything already at the top, so ask for enough to fill the gaps.
export const fetchFrontPage = async (topics) => {
  const [latest, ...lists] = await Promise.all([
    fetchArticles({ ...newest, limit: topCount }),
    ...topics.map(({ slug }) => fetchArticles({ ...newest, topic: slug, limit: topCount + sectionCount })),
  ]);
  const top = latest.articles;
  const topIds = new Set(top.map(({ article_id }) => article_id));
  const sections = topics
    .map(({ slug }, index) => ({
      topic: slug,
      articles: lists[index].articles.filter(({ article_id }) => !topIds.has(article_id)).slice(0, sectionCount),
    }))
    .filter(({ articles }) => articles.length);
  return { top, sections };
};
