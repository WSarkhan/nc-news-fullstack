export const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

export const capitalise = (word) => word.charAt(0).toUpperCase() + word.slice(1);

export const plural = (count, noun) => `${count} ${noun}${count === 1 ? "" : "s"}`;
