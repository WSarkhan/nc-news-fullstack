import { Message } from "@/components/molecules/Message";
import { usePageTitle } from "@/hooks/usePageTitle";

export function NotFoundPage() {
  usePageTitle("Page not found");
  return <Message title="Page not found">There&apos;s nothing at this address.</Message>;
}
