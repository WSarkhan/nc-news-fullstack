import { Meta } from "@/components/atoms/Meta";
import { plural } from "@/utils/format";

// A row of zeros makes the site look empty, so only show what there is.
export function ArticleStats({ votes, commentCount }) {
  if (votes <= 0 && !commentCount) return null;
  return (
    <Meta>
      {votes > 0 && <span>{plural(votes, "vote")}</span>}
      {commentCount > 0 && <span>{plural(commentCount, "comment")}</span>}
    </Meta>
  );
}
