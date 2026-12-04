/**
 * Light or dark. The page follows the device setting (prefers-color-scheme) until the citizen uses
 * the web view's theme switch; that choice stays in the browser (localStorage, never sent to the
 * server) and is applied as <html data-theme="light|dark"> (see globals.css).
 */
export type Theme = "light" | "dark";

const THEME_KEY = "ndi_theme";

/**
 * Runs inline in <head>, before the first paint, so a stored choice never flashes the other
 * theme. scripts/csp.mjs hashes it into the page's CSP like every inline script.
 */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

/** The theme on screen now: the stored choice, else the device setting. */
export function currentTheme(): Theme {
  const stored = document.documentElement.dataset.theme;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Applies a choice and keeps it in this browser. Storage may be unavailable (private mode). */
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* the choice still applies to this page */
  }
}
