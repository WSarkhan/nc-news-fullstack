export const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;

// The API sends the first 240 characters, which can stop in the middle of a word.
export const formatPreview = (preview) =>
  preview.length < 240 ? preview : `${preview.slice(0, preview.lastIndexOf(" "))}…`;
