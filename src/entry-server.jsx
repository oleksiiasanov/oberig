import { renderToString } from "react-dom/server";
import App from "./App.jsx";
import { LANGUAGES } from "./data/content.js";
import { localizePath } from "./lib/locale.js";
import { getPageMeta, sitePages } from "./lib/pageMeta.js";
import { storefront } from "./lib/storefront.js";

export function withCatalog(catalog) {
  const items = {uk:storefront(catalog,"uk"),en:storefront(catalog,"en")};
  return {
    localizePath,
    htmlLang: language => LANGUAGES[language].locale,
    getPageMeta: (path,language)=>getPageMeta(path,language,items[language]),
    sitePages: ()=>sitePages(items.uk),
    renderPage: address=>renderToString(<App address={address} initialCatalog={catalog} />),
  };
}
