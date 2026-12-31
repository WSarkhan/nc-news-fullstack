import { cn } from "cn";

// The headline next to it says what the article is about, so the alt text is empty.
export function ArticleImage({ src, className, ...props }) {
  return (
    <img src={src} alt="" className={cn("w-full rounded-md bg-muted object-cover", className)} {...props} />
  );
}
