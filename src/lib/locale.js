// Each language has its own addresses: Ukrainian at the root, English under /en.
// Inside the app every path is written without the language ("/shop/detector"); links and the address bar add it.
export const ENGLISH_ROOT = "/en";

/** "/en/shop/" -> { language: "en", path: "/shop" } */
export function splitAddress(pathname) {
  const isEnglish = /^\/en(?=\/|$)/i.test(pathname);
  const path = (isEnglish ? pathname.slice(ENGLISH_ROOT.length) : pathname).replace(/\/+$/, "");
  return { language: isEnglish ? "en" : "uk", path: path || "/" };
}

/** "/shop" -> "/en/shop" for English. External links and files stay as they are. */
export function localizePath(href, language) {
  const isPage = href.startsWith("/") && !/\.\w+$/.test(href.split(/[?#]/)[0]) && href !== "/app-update";
  if (language !== "en" || !isPage) return href;
  return ENGLISH_ROOT + (/^\/($|[?#])/.test(href) ? href.slice(1) : href);
}
