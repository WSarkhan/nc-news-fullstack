import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Meta } from "@/components/atoms/Meta";
import { Button } from "@/components/atoms/ui/button";
import { UserAvatar } from "@/components/atoms/UserAvatar";
import { VoteButtons } from "@/components/molecules/VoteButtons";
import { deleteComment, patchCommentVotes } from "@/utils/api";
import { formatDate } from "@/utils/format";

export function Comment({ comment, avatarUrl, isOwn, onVoted, onDeleted }) {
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
      <UserAvatar username={comment.author} src={avatarUrl} className="size-10" />
      <div className="min-w-0 flex-1 space-y-2">
        <Meta>
          <strong className="text-foreground">{comment.author}</strong>
          <span>{formatDate(comment.created_at)}</span>
        </Meta>
        <p className="wrap-anywhere whitespace-pre-line">{comment.body}</p>
        <div className="flex flex-wrap items-center gap-2">
          <VoteButtons
            size="sm"
            noun="comment"
            votes={comment.votes}
            onVote={(change) =>
              patchCommentVotes(comment.comment_id, change).then(() => onVoted(comment.comment_id, change))
            }
          />
          {isOwn && (
            <Button
              variant="ghost"
              size="sm"
              className="text-destructive hover:text-destructive"
              aria-disabled={isDeleting}
              onClick={handleDelete}
            >
              <Trash2 />
              {isDeleting ? "Deleting…" : "Delete"}
            </Button>
          )}
        </div>
        {hasError && <ErrorText>Your comment wasn&apos;t deleted. Try again.</ErrorText>}
      </div>
    </li>
  );
}
