import { useCatalog } from "./lib/useCatalog.js";
import { storefront } from "./lib/storefront.js";
import { catalogItems } from "./lib/liveCatalog.js";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Header } from "./components/Header.jsx";
import { HomePage, SiteFooter } from "./components/home/HomePage.jsx";
import { ShopPage } from "./components/shop/ShopPage.jsx";
import { KitBar, ProductPage } from "./components/shop/ProductPage.jsx";
import { ManualPage } from "./components/ManualPage.jsx";
import { CartPage } from "./components/CartPage.jsx";
import { QuestionnairePage } from "./components/QuestionnairePage.jsx";

import { ServicePage } from "./components/ServicePage.jsx";
import { ServiceRequestPage } from "./components/ServiceRequestPage.jsx";
import { PaymentDeliveryPage } from "./components/PaymentDeliveryPage.jsx";
import { NewsPage } from "./components/NewsPage.jsx";
import { NewsPostPage } from "./components/NewsPostPage.jsx";
import { applyHead } from "./lib/head.js";
import { localizePath, splitAddress } from "./lib/locale.js";
import { getPageMeta, matchPage } from "./lib/pageMeta.js";
import { LanguageContext } from "./lib/language.js";
import { landingContent, LANGUAGES, SELECTABLE_LANGUAGE_CODES } from "./data/content.js";

const THEME_STORAGE_KEY = "dvision-theme";
const THEMES = ["dark", "light"];
// Pages already in the new design: they get the new footer. The others still bring their own old one.
const DESIGNED_PAGES = ["landing", "shop", "product", "cart", "questionnaire", "service", "service-request", "payment-and-delivery", "news", "news-post", "manual"];

function getStoredTheme() {
  if (typeof window === "undefined") return "dark";
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  return THEMES.includes(stored) ? stored : "dark";
}

// The address decides the language and the page. `address` stands in for the address bar when the build renders a page.
function readAddress(address = "/") {
  const { pathname, search } = typeof window === "undefined" ? { pathname: address, search: "" } : window.location;
  return { ...splitAddress(pathname), search };
}

// Pages that open at the top at once; the others glide there.
const INSTANT_PAGES = ["shop", "product", "questionnaire", "service-request", "news-post"];

export default function App({ address, initialCatalog }) {
  const [location, setLocation] = useState(() => readAddress(address));
  const { language, path, search } = location;
  const { page, productId, postId } = useMemo(() => matchPage(path), [path]);
  // Dark is the default theme; the light theme is chosen from the header and remembered.
  const [theme, setTheme] = useState(getStoredTheme);
  const catalog = useCatalog(initialCatalog);
  const items=useMemo(()=>storefront(catalog.data,language),[catalog.data,language]);
  const product=items.find(item=>item.id===productId);
  const shopPage=page==="shop" || page==="product" || page==="order";
  const content = useMemo(() => {const base=landingContent[language] || landingContent.en;return {...base,order:{...base.order,additionalProductsTitle:language==='uk'?'Комплектуючі':'Accessories',items:catalogItems(catalog.data,language)}};}, [language,catalog.data]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#fcfdf9" : "#10150f");
  }, [theme]);

  useEffect(() => {
    const handlePopState = () => setLocation(readAddress());

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if ((page !== "order" && page !== "manual") || typeof window === "undefined" || !window.location.hash) return;

    // getElementById, not querySelector: manual section ids are Notion ids that can start with a digit,
    // which is not a valid CSS selector.
    const target = () => document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
    const isManual = page === "manual";
    const timer = window.setTimeout(() => {
      target()?.scrollIntoView({ behavior: isManual ? "instant" : "smooth", block: "start" });
    }, 60);
    if (!isManual) return () => window.clearTimeout(timer);

    // Manual images load lazily and push the section down after the jump: keep it in view until they
    // settle, the visitor scrolls, or 5 seconds pass.
    const keepInView = (event) => {
      if (event.target?.tagName === "IMG") target()?.scrollIntoView({ behavior: "instant", block: "start" });
    };
    const stopEvents = ["wheel", "touchstart", "keydown", "pointerdown"];
    const stop = () => {
      document.removeEventListener("load", keepInView, true);
      stopEvents.forEach((name) => window.removeEventListener(name, stop));
    };
    document.addEventListener("load", keepInView, true);
    stopEvents.forEach((name) => window.addEventListener(name, stop, { passive: true }));
    const limit = window.setTimeout(stop, 5000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(limit);
      stop();
    };
  }, [page]);

  // The order page is taller than the cart: a smooth scroll started before the page swap ends up at the bottom.
  useLayoutEffect(() => {
    if (page === "cart") window.scrollTo({ top: 0, behavior: "instant" });
  }, [page, search]);

  // Title, description and the other page details search engines and shared links read.
  useEffect(() => {
    document.documentElement.lang = LANGUAGES[language].locale;
    applyHead(getPageMeta(path, language,items));
  }, [path, language,items]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", {
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search,
    });
  }, [path, search, language]);

  // `href` is a page path without the language, or "#section" for a place on the home page.
  const handleNavigate = (href) => {
    const target = href === "#top" ? "/" : href.startsWith("#") ? `/${href}` : href;
    const next = matchPage(splitAddress(target.split(/[?#]/)[0]).path).page;
    window.history.pushState({}, "", localizePath(target, language));
    setLocation(readAddress());
    // An open manual section listens to popstate to go back to the overview.
    if (next === "manual") window.dispatchEvent(new PopStateEvent("popstate"));

    const hash = target.split("#")[1];
    if (hash) {
      window.setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
      return;
    }
    if (INSTANT_PAGES.includes(next)) window.scrollTo({ top: 0, behavior: "instant" });
    // After the page swap, so that a longer page before it does not stop the scroll halfway.
    else window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
  };

  // Opens the same page at the address of the other language, at the same place on the page.
  const handleLanguageChange = (nextLanguage) => {
    if (!SELECTABLE_LANGUAGE_CODES.includes(nextLanguage) || nextLanguage === language) return;
    window.history.pushState({}, "", localizePath(path, nextLanguage) + window.location.search + window.location.hash);
    setLocation(readAddress());
  };

  const handleThemeToggle = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem(THEME_STORAGE_KEY, next);
      return next;
    });
  };

  return (
    <LanguageContext.Provider value={language}>
      <Header
        content={content}
        language={language}
        theme={theme}
        onThemeToggle={handleThemeToggle}
        onLanguageChange={handleLanguageChange}
        onNavigate={handleNavigate}
      />
      {(shopPage || page==="cart") && !catalog.data ? (
        <main className="order-page"><section className="section"><p role="status">{catalog.error ? (language==='uk'?'Не вдалося завантажити товари. Спробуйте ще раз.':'Unable to load products. Please retry.') : (language==='uk'?'Завантажуємо товари…':'Loading products…')}</p>{catalog.error && <button className="btn btn-primary" onClick={catalog.retry}>{language==='uk'?'Повторити':'Retry'}</button>}</section></main>
      ) : page === "shop" || page==="order" || (page==="product" && !product) ? (
        <ShopPage items={items} language={language} onNavigate={handleNavigate} />
      ) : page === "product" ? (
        <ProductPage items={items} key={productId} id={productId} language={language} onNavigate={handleNavigate} />
      ) : page === "manual" ? (
        <ManualPage content={content} language={language} address={address} onNavigate={handleNavigate} />

      ) : page === "cart" ? (
        <CartPage items={items} content={content} search={search} onNavigate={handleNavigate} />
      ) : page === "questionnaire" ? (
        <QuestionnairePage language={language} onNavigate={handleNavigate} />
      ) : page === "service" ? (
        <ServicePage content={content} onNavigate={handleNavigate} />
      ) : page === "service-request" ? (
        <ServiceRequestPage content={content} onNavigate={handleNavigate} />
      ) : page === "payment-and-delivery" ? (
        <PaymentDeliveryPage content={content} onNavigate={handleNavigate} />
      ) : page === "news" ? (
        <NewsPage content={content} language={language} onNavigate={handleNavigate} />
      ) : page === "news-post" ? (
        <NewsPostPage content={content} language={language} postId={postId} onNavigate={handleNavigate} />
      ) : (
        <HomePage items={items} language={language} onNavigate={handleNavigate} />
      )}
      {DESIGNED_PAGES.includes(page) ? <SiteFooter language={language} /> : null}
      {product ? <KitBar items={items} id={productId} language={language} onNavigate={handleNavigate} /> : null}
    </LanguageContext.Provider>
  );
}
