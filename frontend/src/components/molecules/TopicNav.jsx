import { cn } from "cn";
import { NavLink } from "react-router-dom";
import { capitalise } from "@/utils/format";

const linkStyles =
  "rounded-none border-b-4 border-transparent py-2 font-semibold transition-colors hover:text-topic aria-[current=page]:border-topic aria-[current=page]:text-topic";

export function TopicNav({ topics, className }) {
  return (
    <nav aria-label="Topics" className={cn("flex gap-2 text-sm min-[22rem]:gap-3 min-[22rem]:text-base sm:gap-6", className)}>
      <NavLink to="/" end className={linkStyles}>
        Home
      </NavLink>
      {topics.map(({ slug }) => (
        <NavLink key={slug} to={`/${slug}`} data-topic={slug} className={linkStyles}>
          {capitalise(slug)}
        </NavLink>
      ))}
      <NavLink to="/articles" end className={linkStyles}>
        All
      </NavLink>
    </nav>
  );
}
