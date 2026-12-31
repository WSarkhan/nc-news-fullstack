import { useRef, useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { Label } from "@/components/atoms/ui/label";
import { Textarea } from "@/components/atoms/ui/textarea";
import { postComment } from "@/utils/api";

export function CommentForm({ articleId, username, onPosted }) {
  const boxRef = useRef(null);
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isPosting) return;
    setIsPosting(true);
    setHasError(false);
    postComment(articleId, username, draft.trim())
      .then((comment) => {
        onPosted(comment);
        setDraft("");
        boxRef.current.focus();
      })
      .catch(() => setHasError(true))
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
      {hasError && <ErrorText>Your comment wasn&apos;t posted. Try again.</ErrorText>}
    </form>
  );
}
