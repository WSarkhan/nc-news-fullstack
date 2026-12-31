// Hidden until a keyboard user tabs to it.
export function SkipLink() {
  return (
    <a
      href="#main"
      className="sr-only bg-background p-3 font-semibold focus:not-sr-only focus:absolute focus:z-10 focus:m-2 focus:p-3"
    >
      Skip to content
    </a>
  );
}
