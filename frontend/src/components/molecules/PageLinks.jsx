import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/atoms/ui/button";

export function PageLinks({ page, pageCount, getSearch }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pages" className="grid grid-cols-3 items-center border-t pt-6 text-sm">
      <div>
        {page > 1 && (
          <Button asChild variant="outline">
            <Link to={{ search: getSearch(page - 1) }}>
              <ArrowLeft aria-hidden="true" />
              Previous
            </Link>
          </Button>
        )}
      </div>
      <p className="text-center text-muted-foreground">
        Page {page} of {pageCount}
      </p>
      <div className="text-right">
        {page < pageCount && (
          <Button asChild variant="outline">
            <Link to={{ search: getSearch(page + 1) }}>
              Next
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        )}
      </div>
    </nav>
  );
}
