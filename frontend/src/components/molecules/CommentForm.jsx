import { useRef, useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { Label } from "@/components/atoms/ui/label";
import { Textarea } from "@/components/atoms/ui/textarea";
import { getRetryAdvice, postComment } from "@/utils/api";

export function CommentForm({ articleId, username, onPosted }) {
  const boxRef = useRef(null);
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isPosting) return;
    setIsPosting(true);
    setError(null);
    postComment(articleId, username, draft.trim())
      .then((comment) => {
        onPosted(comment);
        setDraft("");
        boxRef.current.focus();
      })
      .catch(setError)
      .finally(() => setIsPosting(false));
  };

  return (
    <form onSubmit={handleSubmit} className="grid justify-items-start gap-3">
      <Label htmlFor="comment">Add a comment as {username}</Label>
      <Textarea
        ref={boxRef}
        id="comment"
        className="min-h-24"
        value={draft}
        readOnly={isPosting}
        onChange={({ target }) => setDraft(target.value)}
      />
      <Button type="submit" disabled={!draft.trim()} aria-disabled={isPosting}>
        {isPosting ? "Posting…" : "Post comment"}
      </Button>
      {error && <ErrorText>Your comment wasn&apos;t posted. {getRetryAdvice(error)}</ErrorText>}
    </form>
  );
}
