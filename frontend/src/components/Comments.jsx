import { useContext, useEffect, useState } from "react";
import { UserContext } from "../context/UserContext";
import { fetchComments, getErrorMessage, postComment } from "../utils/api";
import { plural } from "../utils/format";
import { Comment } from "./Comment";

export const Comments = ({ articleId }) => {
  const user = useContext(UserContext);
  const [comments, setComments] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [postError, setPostError] = useState(false);

  useEffect(() => {
    fetchComments(articleId)
      .then(setComments)
      .catch((error) => setLoadError(getErrorMessage(error)));
  }, [articleId]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsPosting(true);
    setPostError(false);
    postComment(articleId, user.username, draft.trim())
      .then((comment) => {
        setComments((current) => [comment, ...current]);
        setDraft("");
      })
      .catch(() => setPostError(true))
      .finally(() => setIsPosting(false));
  };

  const handleDeleted = (id) =>
    setComments((current) => current.filter(({ comment_id }) => comment_id !== id));

  if (loadError) {
    return (
      <p className="error" role="alert">
        {loadError}
      </p>
    );
  }
  if (!comments) return <p className="status">Loading comments…</p>;

  return (
    <section className="comments">
      <h2>{comments.length ? plural(comments.length, "comment") : "No comments yet"}</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="comment">Add a comment as {user.username}</label>
        <textarea id="comment" rows="3" value={draft} onChange={({ target }) => setDraft(target.value)} />
        <button type="submit" className="button" disabled={isPosting || !draft.trim()}>
          {isPosting ? "Posting…" : "Post comment"}
        </button>
        {postError && (
          <p className="error" role="alert">
            Your comment wasn&apos;t posted. Try again.
          </p>
        )}
      </form>
      <ul className="comment-list">
        {comments.map((comment) => (
          <Comment key={comment.comment_id} comment={comment} onDeleted={handleDeleted} />
        ))}
      </ul>
    </section>
  );
};
