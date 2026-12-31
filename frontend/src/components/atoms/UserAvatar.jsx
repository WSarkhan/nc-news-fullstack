import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/ui/avatar";

// Always shown beside the username, so screen readers can skip it.
export function UserAvatar({ username, src }) {
  return (
    <Avatar aria-hidden="true">
      {src && <AvatarImage src={src} alt="" className="object-contain" />}
      <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
