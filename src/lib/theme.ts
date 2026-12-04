/**
 * Light or dark. The page follows the device setting (prefers-color-scheme) until the citizen uses
 * the web view's theme switch; that choice is stored in a cookie, like the language, and applied
 * as <html data-theme="light|dark"> (see globals.css).
 */
export type Theme = "light" | "dark";

export const THEME_COOKIE = "ndi_theme";

/**
 * Runs inline in <head>, before the first paint, so a stored choice never flashes the other
 * theme. scripts/csp.mjs hashes it into the page's CSP like every inline script.
 */
export const THEME_INIT_SCRIPT = `try{var m=document.cookie.match(/(?:^|;\\s*)${THEME_COOKIE}=(light|dark)(?:;|$)/);if(m)document.documentElement.dataset.theme=m[1]}catch(e){}`;

/** The theme on screen now: the stored choice, else the device setting. */
export function currentTheme(): Theme {
  const stored = document.documentElement.dataset.theme;
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Applies a choice and keeps it for a year. */
export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${THEME_COOKIE}=${theme}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}
