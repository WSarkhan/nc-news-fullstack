import { useContext, useState } from "react";
import { UserContext } from "../context/UserContext";
import { deleteComment } from "../utils/api";
import { formatDate, plural } from "../utils/format";

export const Comment = ({ comment, onDeleted }) => {
  const user = useContext(UserContext);
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setHasError(false);
    deleteComment(comment.comment_id)
      .then(() => onDeleted(comment.comment_id))
      .catch(() => {
        setIsDeleting(false);
        setHasError(true);
      });
  };

  return (
    <li className="comment">
      <p className="meta">
        <strong>{comment.author}</strong>
        <span>{formatDate(comment.created_at)}</span>
        <span>{plural(comment.votes, "vote")}</span>
      </p>
      <p className="comment-body">{comment.body}</p>
      {user.username === comment.author && (
        <button type="button" className="text-button" disabled={isDeleting} onClick={handleDelete}>
          {isDeleting ? "Deleting…" : "Delete"}
        </button>
      )}
      {hasError && (
        <p className="error" role="alert">
          Your comment wasn&apos;t deleted. Try again.
        </p>
      )}
    </li>
  );
};
