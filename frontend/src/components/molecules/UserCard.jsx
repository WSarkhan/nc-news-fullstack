import { Check } from "lucide-react";
import { Button } from "@/components/atoms/ui/button";
import { UserAvatar } from "@/components/atoms/UserAvatar";

export function UserCard({ user, isCurrent, onChoose }) {
  return (
    <li className="flex items-center gap-4 rounded-lg border p-4">
      <UserAvatar username={user.username} src={user.avatar_url} className="size-16" />
      <div className="min-w-0 flex-1">
        <h2 className="text-lg leading-tight">{user.name}</h2>
        <p className="truncate text-sm text-muted-foreground">{user.username}</p>
      </div>
      {isCurrent ? (
        <p className="flex items-center gap-1.5 text-sm font-semibold">
          <Check aria-hidden="true" className="size-4" />
          You
        </p>
      ) : (
        <Button variant="outline" aria-label={`Switch to ${user.username}`} onClick={() => onChoose(user.username)}>
          Switch
        </Button>
      )}
    </li>
  );
}
