const storageKey = "htw.theme.v1";
const systemQuery = "(prefers-color-scheme: dark)";

export const themeConfig = { storageKey, systemQuery } as const;

// Runs synchronously in the document head before the page can paint.
export const themeInitScript = `(() => {
  let saved;
  try { saved = localStorage.getItem(${JSON.stringify(storageKey)}); } catch {}
  const dark = saved === "dark" || (saved !== "light" && matchMedia(${JSON.stringify(systemQuery)}).matches);
  document.documentElement.classList.toggle("dark", dark);
})();`;
