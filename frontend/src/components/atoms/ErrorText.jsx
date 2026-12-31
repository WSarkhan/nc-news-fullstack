export function ErrorText({ children }) {
  return (
    <p role="alert" className="text-sm text-destructive">
      {children}
    </p>
  );
}
