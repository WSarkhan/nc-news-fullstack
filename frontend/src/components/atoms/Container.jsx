import { cn } from "cn";

export function Container({ as: Element = "div", className, ...props }) {
  return <Element className={cn("mx-auto max-w-7xl px-4 sm:px-6", className)} {...props} />;
}
