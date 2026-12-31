import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router-dom";
import { ArticleGrid } from "@/components/organisms/ArticleGrid";
import { capitalise } from "@/utils/format";

export function TopicSection({ topic, title = capitalise(topic), articles }) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} data-topic={topic} className="space-y-6 border-t-4 border-topic pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id={headingId} className="text-3xl tracking-tight text-topic">
          {title}
        </h2>
        <Link to={`/${topic}`} className="flex items-center gap-1 text-sm font-semibold hover:text-topic">
          All {topic}
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <ArticleGrid articles={articles} showTopic={false} heading="h3" />
    </section>
  );
}
