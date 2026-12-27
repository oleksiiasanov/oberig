import { createContext, useContext } from "react";
import { localizePath } from "./locale.js";

/** The language the visitor reads the site in, for small shared parts such as prices and links. */
export const LanguageContext = createContext("uk");

/** Turns a page path into the address of that page in the current language. */
export function useLocalize() {
  const language = useContext(LanguageContext);
  return (href) => localizePath(href, language);
}
