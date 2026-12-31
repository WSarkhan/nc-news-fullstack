import { cn } from "cn";
import { NavLink } from "react-router-dom";
import { capitalise } from "@/utils/format";

const linkStyles =
  "rounded-none border-b-4 border-transparent py-2 font-semibold transition-colors hover:text-topic aria-[current=page]:border-topic aria-[current=page]:text-topic";

export function TopicNav({ topics, className }) {
  return (
    <nav aria-label="Topics" className={cn("flex gap-4 sm:gap-6", className)}>
      <NavLink to="/" end className={linkStyles}>
        All
      </NavLink>
      {topics.map(({ slug }) => (
        <NavLink key={slug} to={`/${slug}`} data-topic={slug} className={linkStyles}>
          {capitalise(slug)}
        </NavLink>
      ))}
    </nav>
  );
}
