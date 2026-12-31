import { cn } from "cn";
import { Link } from "react-router-dom";
import { capitalise } from "@/utils/format";

const styles = "block w-fit text-sm font-semibold text-topic";

export function TopicLabel({ topic, isLink = false }) {
  if (!isLink) return <p className={styles}>{capitalise(topic)}</p>;
  return (
    <Link to={`/${topic}`} className={cn(styles, "hover:underline")}>
      {capitalise(topic)}
    </Link>
  );
}
