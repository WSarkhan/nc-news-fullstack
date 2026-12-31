import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/ui/avatar";

// Always shown beside the username, so screen readers can skip it.
export function UserAvatar({ username, src, className }) {
  return (
    <Avatar aria-hidden="true" className={className}>
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
