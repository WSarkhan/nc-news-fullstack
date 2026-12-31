import { useContext, useEffect, useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { Comment } from "@/components/molecules/Comment";
import { CommentForm } from "@/components/molecules/CommentForm";
import { UserContext } from "@/context/UserContext";
import { fetchComments, getErrorMessage } from "@/utils/api";
import { plural } from "@/utils/format";

export function CommentSection({ articleId }) {
  const user = useContext(UserContext);
  const [comments, setComments] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchComments(articleId)
      .then(setComments)
      .catch((err) => setError(getErrorMessage(err)));
  }, [articleId]);

  const handlePosted = (comment) => setComments((current) => [comment, ...current]);
  const handleDeleted = (id) =>
    setComments((current) => current.filter(({ comment_id }) => comment_id !== id));

  if (error) return <ErrorText>{error}</ErrorText>;
  if (!comments) return <Skeleton role="status" aria-label="Loading comments" className="h-40" />;

  return (
    <section className="space-y-6 border-t pt-8">
      <h2 className="text-2xl">
        {comments.length ? plural(comments.length, "comment") : "No comments yet"}
      </h2>
      <CommentForm articleId={articleId} username={user.username} onPosted={handlePosted} />
      <ul>
        {comments.map((comment) => (
          <Comment
            key={comment.comment_id}
            comment={comment}
            isOwn={comment.author === user.username}
            onDeleted={handleDeleted}
          />
        ))}
      </ul>
    </section>
  );
}
