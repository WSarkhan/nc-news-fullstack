import { Avatar, AvatarFallback, AvatarImage } from "@/components/atoms/ui/avatar";

// Always shown beside the username, so screen readers can skip it. The pictures
// are drawn on white, so they keep a white background in dark mode.
export function UserAvatar({ username, src, className }) {
  return (
    <Avatar aria-hidden="true" className={className}>
      {src && <AvatarImage src={src} alt="" className="bg-white object-contain" />}
      <AvatarFallback>{username.charAt(0).toUpperCase()}</AvatarFallback>
    </Avatar>
  );
}
