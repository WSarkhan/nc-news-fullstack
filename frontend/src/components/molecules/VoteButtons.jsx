import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Toggle } from "@/components/atoms/ui/toggle";
import { patchArticleVotes } from "@/utils/api";

const toggleStyles =
  "data-[state=on]:bg-topic data-[state=on]:text-white data-[state=on]:hover:bg-topic data-[state=on]:hover:text-white";

export function VoteButtons({ articleId, votes }) {
  const [myVote, setMyVote] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);

  // aria-disabled, unlike disabled, keeps keyboard focus on the button while saving.
  const vote = (next) => {
    if (isSaving) return;
    const previous = myVote;
    setMyVote(next);
    setHasError(false);
    setIsSaving(true);
    patchArticleVotes(articleId, next - previous)
      .catch(() => {
        setMyVote(previous);
        setHasError(true);
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex items-center gap-1 rounded-lg border p-1">
        <Toggle
          size="lg"
          aria-label="Vote up"
          className={toggleStyles}
          pressed={myVote === 1}
          aria-disabled={isSaving}
          onPressedChange={(pressed) => vote(pressed ? 1 : 0)}
        >
          <ArrowUp />
        </Toggle>
        <output aria-label="Votes" className="min-w-8 text-center font-semibold tabular-nums">
          {votes + myVote}
        </output>
        <Toggle
          size="lg"
          aria-label="Vote down"
          className={toggleStyles}
          pressed={myVote === -1}
          aria-disabled={isSaving}
          onPressedChange={(pressed) => vote(pressed ? -1 : 0)}
        >
          <ArrowDown />
        </Toggle>
      </div>
      {hasError && <ErrorText>Your vote wasn&apos;t saved. Try again.</ErrorText>}
    </div>
  );
}
