// Used only by the build (scripts/prerender.mjs) to turn every page into ready-made HTML.
import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { LANGUAGES } from "./data/content.js";

export { localizePath } from "./lib/locale.js";
export { getPageMeta, sitePages } from "./lib/pageMeta.js";

export const htmlLang = (language) => LANGUAGES[language].locale;
export const renderPage = (address) => renderToString(<App address={address} />);
