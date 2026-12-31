import { useRef } from "react";
import { Skeleton } from "@/components/atoms/ui/skeleton";
import { ErrorText } from "@/components/atoms/ErrorText";
import { UserCard } from "@/components/molecules/UserCard";
import { useSite } from "@/context/SiteContext";
import { usePageTitle } from "@/hooks/usePageTitle";

export function UsersPage() {
  const { users, user, chooseUser } = useSite();
  const statusRef = useRef(null);
  usePageTitle("Switch user");

  const handleChoose = (username) => {
    chooseUser(username);
    // The button that was pressed has gone, so give keyboard users somewhere to be.
    statusRef.current.focus();
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl tracking-tight">Switch user</h1>
        <p ref={statusRef} tabIndex={-1} role="status" className="text-muted-foreground outline-none">
          You&apos;re using NC News as {user.name || user.username}.
        </p>
      </div>
      {!users && <Skeleton role="status" aria-label="Loading users" className="h-64" />}
      {users?.length === 0 && <ErrorText>The users couldn&apos;t be loaded. Refresh to try again.</ErrorText>}
      {users && (
        <ul className="grid gap-4 md:grid-cols-2">
          {users.map((each) => (
            <UserCard
              key={each.username}
              user={each}
              isCurrent={each.username === user.username}
              onChoose={handleChoose}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
