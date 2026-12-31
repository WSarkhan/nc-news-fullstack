import { Link } from "react-router-dom";
import { Button } from "@/components/atoms/ui/button";

export function Message({ title, children }) {
  return (
    <div role="alert" className="max-w-xl py-12">
      <h1 className="mb-3 text-3xl">{title}</h1>
      <p className="mb-6">{children}</p>
      <Button asChild>
        <Link to="/articles">See all articles</Link>
      </Button>
    </div>
  );
}
