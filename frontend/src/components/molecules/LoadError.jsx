import { ErrorText } from "@/components/atoms/ErrorText";
import { Button } from "@/components/atoms/ui/button";
import { getErrorMessage } from "@/utils/api";

export function LoadError({ error, onRetry }) {
  return (
    <div className="grid justify-items-start gap-4">
      <ErrorText>{getErrorMessage(error)}</ErrorText>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
