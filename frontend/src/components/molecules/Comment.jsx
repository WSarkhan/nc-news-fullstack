import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Meta } from "@/components/atoms/Meta";
import { UserAvatar } from "@/components/atoms/UserAvatar";
import { Button } from "@/components/atoms/ui/button";
import { deleteComment } from "@/utils/api";
import { formatDate, plural } from "@/utils/format";

export function Comment({ comment, isOwn, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleDelete = () => {
    if (isDeleting) return;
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
    <li className="flex gap-3 border-t py-5">
      <UserAvatar username={comment.author} />
      <div className="min-w-0 flex-1 space-y-1">
        <Meta>
          <strong className="text-foreground">{comment.author}</strong>
          <span>{formatDate(comment.created_at)}</span>
          <span>{plural(comment.votes, "vote")}</span>
        </Meta>
        <p className="wrap-anywhere whitespace-pre-line">{comment.body}</p>
        {isOwn && (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2.5 text-destructive hover:text-destructive"
            aria-disabled={isDeleting}
            onClick={handleDelete}
          >
            <Trash2 />
            {isDeleting ? "Deleting…" : "Delete"}
          </Button>
        )}
        {hasError && <ErrorText>Your comment wasn&apos;t deleted. Try again.</ErrorText>}
      </div>
    </li>
  );
}
