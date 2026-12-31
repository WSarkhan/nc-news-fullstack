import { useState } from "react";
import { patchArticleVotes } from "../utils/api";

const Arrow = ({ down = false }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d={down ? "M12 5v14m-6-6 6 6 6-6" : "M12 19V5m-6 6 6-6 6 6"} />
  </svg>
);

export const VoteButtons = ({ articleId, votes }) => {
  const [myVote, setMyVote] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);

  const vote = (choice) => {
    const previous = myVote;
    const next = previous === choice ? 0 : choice;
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
    <div className="votes">
      <div className="vote-buttons">
        <button type="button" aria-label="Vote up" aria-pressed={myVote === 1} disabled={isSaving} onClick={() => vote(1)}>
          <Arrow />
        </button>
        <span aria-live="polite" aria-label="Votes">
          {votes + myVote}
        </span>
        <button type="button" aria-label="Vote down" aria-pressed={myVote === -1} disabled={isSaving} onClick={() => vote(-1)}>
          <Arrow down />
        </button>
      </div>
      {hasError && (
        <p className="error" role="alert">
          Your vote wasn&apos;t saved. Try again.
        </p>
      )}
    </div>
  );
};
