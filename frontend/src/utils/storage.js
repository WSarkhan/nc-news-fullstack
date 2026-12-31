// Browsers can block storage, for example in private windows. Then choices
// just last until the page is closed.
export const readSaved = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

export const save = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage is unavailable.
  }
};
