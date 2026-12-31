import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ErrorText } from "@/components/atoms/ErrorText";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/atoms/ui/alert-dialog";
import { Button } from "@/components/atoms/ui/button";
import { useNavigateIfStillHere } from "@/hooks/useNavigateIfStillHere";
import { deleteArticle } from "@/utils/api";

export function DeleteArticle({ articleId }) {
  const navigate = useNavigateIfStillHere();
  const [isDeleting, setIsDeleting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const handleDelete = () => {
    setIsDeleting(true);
    setHasError(false);
    deleteArticle(articleId)
      .then(() => navigate("/", { replace: true }))
      .catch(() => {
        setIsDeleting(false);
        setHasError(true);
      });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="ghost" className="text-destructive hover:text-destructive" disabled={isDeleting}>
            <Trash2 />
            {isDeleting ? "Deleting…" : "Delete article"}
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this article?</AlertDialogTitle>
            <AlertDialogDescription>
              Its comments will be deleted too. You can&apos;t undo this.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Yes, delete it</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {hasError && <ErrorText>Your article wasn&apos;t deleted. Try again.</ErrorText>}
    </div>
  );
}
