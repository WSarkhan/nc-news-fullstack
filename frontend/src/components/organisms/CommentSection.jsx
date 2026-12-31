import { useCallback, useRef, useState } from "react";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { Comment } from "@/components/molecules/Comment";
import { CommentForm } from "@/components/molecules/CommentForm";
import { LoadError } from "@/components/molecules/LoadError";
import { SortSelect } from "@/components/molecules/SortSelect";
import { useSite } from "@/context/SiteContext";
import { commentSortOptions, defaultCommentSort } from "@/data/commentSortOptions";
import { useLoad } from "@/hooks/useLoad";
import { fetchComments } from "@/utils/api";
import { plural } from "@/utils/format";
import { sortComments } from "@/utils/sortComments";

const getHeading = (comments) => {
  if (!comments) return "Comments";
  return comments.length ? plural(comments.length, "comment") : "No comments yet";
};

export function CommentSection({ articleId }) {
  const { user, findUser } = useSite();
  const headingRef = useRef(null);
  const [announcement, setAnnouncement] = useState("");
  const [sort, setSort] = useState(defaultCommentSort);
  // Votes made on this page, so that sorting by votes uses the numbers on screen.
  const myVotes = useRef({});
  const load = useCallback(
    () => fetchComments(articleId).then((loaded) => sortComments(loaded, defaultCommentSort)),
    [articleId]
  );
  const { data: comments, error, retry, setData: setComments } = useLoad(load);

  // Only sorts when asked, so comments never move while you vote, and one you
  // have just posted stays at the top.
  const handleSort = (nextSort) => {
    setSort(nextSort);
    setComments((current) => sortComments(current, nextSort, myVotes.current));
  };

  const handleVoted = (id, change) => {
    myVotes.current[id] = (myVotes.current[id] ?? 0) + change;
  };

  const handlePosted = (comment) => {
    setComments((current) => [comment, ...current]);
    setAnnouncement(`Comment posted. ${plural(comments.length + 1, "comment")}.`);
  };

  const handleDeleted = (id) => {
    setComments((current) => current.filter(({ comment_id }) => comment_id !== id));
    setAnnouncement(`Comment deleted. ${plural(comments.length - 1, "comment")}.`);
    // The Delete button has gone, so give keyboard users somewhere sensible to be.
    headingRef.current.focus();
  };

  return (
    <section className="space-y-6 border-t pt-8">
      <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none">
        {getHeading(comments)}
      </h2>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {error && <LoadError error={error} onRetry={retry} />}
      {!comments && !error && <Skeleton role="status" aria-label="Loading comments" className="h-40" />}
      {comments && (
        <>
          <CommentForm articleId={articleId} username={user.username} onPosted={handlePosted} />
          {comments.length > 1 && (
            <div className="flex justify-end">
              <SortSelect options={commentSortOptions} value={sort} onChange={handleSort} />
            </div>
          )}
          <ul>
            {comments.map((comment) => (
              <Comment
                key={comment.comment_id}
                comment={comment}
                avatarUrl={findUser(comment.author)?.avatar_url}
                isOwn={comment.author === user.username}
                onVoted={handleVoted}
                onDeleted={handleDeleted}
              />
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
