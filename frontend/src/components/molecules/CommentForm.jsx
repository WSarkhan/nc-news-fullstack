import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { Label } from "@/components/atoms/ui/label";
import { Textarea } from "@/components/atoms/ui/textarea";
import { postComment } from "@/utils/api";

export function CommentForm({ articleId, username, onPosted }) {
  const [draft, setDraft] = useState("");
  const [isPosting, setIsPosting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    setIsPosting(true);
    setHasError(false);
    postComment(articleId, username, draft.trim())
      .then((comment) => {
        onPosted(comment);
        setDraft("");
      })
      .catch(() => setHasError(true))
      .finally(() => setIsPosting(false));
  };

  return (
    <form onSubmit={handleSubmit} className="grid justify-items-start gap-3">
      <Label htmlFor="comment">Add a comment as {username}</Label>
      <Textarea
        id="comment"
        className="min-h-24"
        value={draft}
        disabled={isPosting}
        onChange={({ target }) => setDraft(target.value)}
      />
      <Button type="submit" disabled={isPosting || !draft.trim()}>
        {isPosting ? "Posting…" : "Post comment"}
      </Button>
      {hasError && <ErrorText>Your comment wasn&apos;t posted. Try again.</ErrorText>}
    </form>
  );
}
