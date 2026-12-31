import { ArrowDown, ArrowUp } from "lucide-react";
import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import { Toggle } from "@/components/atoms/ui/toggle";
import { capitalise } from "@/utils/format";

const toggleStyles =
  "data-[state=on]:bg-topic data-[state=on]:text-background data-[state=on]:hover:bg-topic data-[state=on]:hover:text-background";

// onVote saves the change in votes and returns a promise. `noun` is what is being voted on.
export function VoteButtons({ votes, onVote, noun, size = "lg" }) {
  const [myVote, setMyVote] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [hasError, setHasError] = useState(false);
  const suffix = noun ? ` this ${noun}` : "";

  // aria-disabled, unlike disabled, keeps keyboard focus on the button while saving.
  const vote = (next) => {
    if (isSaving) return;
    const previous = myVote;
    setMyVote(next);
    setHasError(false);
    setIsSaving(true);
    onVote(next - previous)
      .catch(() => {
        setMyVote(previous);
        setHasError(true);
      })
      .finally(() => setIsSaving(false));
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <div className="flex items-center gap-1 rounded-lg border p-0.5">
        <Toggle
          size={size}
          aria-label={`Vote up${suffix}`}
          className={toggleStyles}
          pressed={myVote === 1}
          aria-disabled={isSaving}
          onPressedChange={(pressed) => vote(pressed ? 1 : 0)}
        >
          <ArrowUp />
        </Toggle>
        <output
          aria-label={noun ? `${capitalise(noun)} votes` : "Votes"}
          className="min-w-7 text-center text-sm font-semibold tabular-nums"
        >
          {votes + myVote}
        </output>
        <Toggle
          size={size}
          aria-label={`Vote down${suffix}`}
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
