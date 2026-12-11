import { useCatalog } from "./lib/useCatalog.js";
import { catalogItems } from "./lib/liveCatalog.js";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { Header } from "./components/Header.jsx";
import { Hero } from "./components/Hero.jsx";
import { ProductOverview } from "./components/ProductOverview.jsx";
import { SocialReels } from "./components/SocialReels.jsx";
import { Tools } from "./components/Tools.jsx";
import { FAQ } from "./components/FAQ.jsx";
import { FinalCTA } from "./components/FinalCTA.jsx";
import { ManualPage } from "./components/ManualPage.jsx";
import { CartPage } from "./components/CartPage.jsx";
import { OrderPage } from "./components/OrderPage.jsx";
import { ServicePage } from "./components/ServicePage.jsx";
import { ServiceRequestPage } from "./components/ServiceRequestPage.jsx";
import { PaymentDeliveryPage } from "./components/PaymentDeliveryPage.jsx";
import { NewsPage } from "./components/NewsPage.jsx";
import { NewsPostPage } from "./components/NewsPostPage.jsx";
import { getPostIdFromPath, getSortedPosts } from "./lib/newsMeta.js";
import { landingContent, LANGUAGES, SELECTABLE_LANGUAGE_CODES } from "./data/content.js";

const STORAGE_KEY = "dvision-language";
const LOGO_STORAGE_KEY = "dvision-logo-variant";
const DEFAULT_LOGO_VARIANT = "sdr";
const LOGO_VARIANTS = ["base", "sdr"];

function getFallbackLanguage() {
  if (typeof navigator === "undefined") return "en";
  return navigator.language?.toLowerCase().startsWith("uk") ? "uk" : "en";
}

function isSupportedLanguage(language) {
  return SELECTABLE_LANGUAGE_CODES.includes(language);
}

function isSupportedLogoVariant(variant) {
  return LOGO_VARIANTS.includes(variant);
}

function getPageFromLocation() {
  if (typeof window === "undefined") return "landing";
  const path = window.location.pathname.replace(/\/$/, "");
  if (path === "/manual" || path.startsWith("/manual/")) return "manual";
  if (path === "/order") return "order";
  if (path === "/cart") return "cart";
  if (path === "/service") return "service";
  if (path === "/service-request") return "service-request";
  if (path === "/payment-and-delivery") return "payment-and-delivery";
  if (path === "/news") return "news";
  if (getPostIdFromPath(path)) return "news-post";
  return "landing";
}

export default function App() {
  const [language, setLanguage] = useState(() => {
    if (typeof window === "undefined") return "en";
    const stored = localStorage.getItem(STORAGE_KEY);
    return isSupportedLanguage(stored) ? stored : getFallbackLanguage();
  });
  const [logoVariant, setLogoVariant] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_LOGO_VARIANT;
    const stored = localStorage.getItem(LOGO_STORAGE_KEY);
    return isSupportedLogoVariant(stored) ? stored : DEFAULT_LOGO_VARIANT;
  });
  const [page, setPage] = useState(getPageFromLocation);
  const [newsPostId, setNewsPostId] = useState(() => (typeof window === "undefined" ? null : getPostIdFromPath(window.location.pathname)));
  const [cartSearch, setCartSearch] = useState(() => (typeof window === "undefined" ? "" : window.location.search));
  const catalog = useCatalog();
  const content = useMemo(() => {const base=landingContent[language] || landingContent.en;return {...base,order:{...base.order,additionalProductsTitle:language==='uk'?'Комплектуючі':'Accessories',items:catalogItems(catalog.data,language)}};}, [language,catalog.data]);

  useEffect(() => {
    if (typeof window === "undefined" || localStorage.getItem(STORAGE_KEY)) return;

    const controller = new AbortController();

    fetch("https://ipapi.co/json/", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((geo) => {
        if (!geo?.country_code) return;
        setLanguage(geo.country_code === "UA" ? "uk" : "en");
      })
      .catch(() => {
        setLanguage(getFallbackLanguage());
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.documentElement.lang = LANGUAGES[language].locale;
  }, [language]);

  useEffect(() => {
    const handlePopState = () => {
      setPage(getPageFromLocation());
      setNewsPostId(getPostIdFromPath(window.location.pathname));
      setCartSearch(window.location.search);
    };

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
  }, [page, cartSearch]);

  useEffect(() => {
    const baseTitle = "D·Vision SDR. Детектор БПЛА на основі SDR-платформи";
    const pageLabel =
      page === "manual"
        ? content.manual.navLabel
        : page === "order"
          ? content.order.navLabel
          : page === "cart"
            ? content.cart.navLabel
            : page === "service"
              ? content.service.navLabel
              : page === "service-request"
              ? content.serviceRequest.navLabel
              : page === "payment-and-delivery"
                ? content.paymentDelivery.navLabel
                : page === "news"
                  ? content.news.navLabel
                  : page === "news-post"
                    ? getSortedPosts(language).find((post) => post.id === newsPostId)?.title || content.news.notFoundTitle
                    : null;
    document.title = pageLabel ? `${pageLabel} | D·Vision SDR` : baseTitle;
  }, [content.manual.navLabel, content.order.navLabel, content.cart.navLabel, content.service.navLabel, content.serviceRequest.navLabel, content.paymentDelivery.navLabel, content.news.navLabel, content.news.notFoundTitle, language, newsPostId, page]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.gtag !== "function") return;
    window.gtag("event", "page_view", {
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search,
    });
  }, [page, cartSearch, newsPostId]);

  const handleNavigate = (href) => {
    if (href === "/manual") {
      window.history.pushState({}, "", "/manual");
      // An open manual section listens to popstate to go back to the overview.
      window.dispatchEvent(new PopStateEvent("popstate"));
      setPage("manual");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (href === "/order") {
      window.history.pushState({}, "", "/order");
      setPage("order");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (href.startsWith("/order#")) {
      const hash = href.slice("/order".length);
      window.history.pushState({}, "", href);
      setPage("order");
      window.setTimeout(() => {
        document.querySelector(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
      return;
    }

    if (href === "/cart" || href.startsWith("/cart?")) {
      window.history.pushState({}, "", href);
      setCartSearch(href.slice("/cart".length));
      setPage("cart");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (href === "/service") {
      window.history.pushState({}, "", "/service");
      setPage("service");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (href === "/service-request") {
      window.history.pushState({}, "", "/service-request");
      setPage("service-request");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (href === "/payment-and-delivery") {
      window.history.pushState({}, "", "/payment-and-delivery");
      setPage("payment-and-delivery");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (getPostIdFromPath(href)) {
      window.history.pushState({}, "", href);
      setNewsPostId(getPostIdFromPath(href));
      setPage("news-post");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (href === "/news") {
      window.history.pushState({}, "", "/news");
      setPage("news");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    if (href === "/" || href === "#top") {
      window.history.pushState({}, "", "/");
      setPage("landing");
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
      return;
    }

    if (href.startsWith("#")) {
      window.history.pushState({}, "", `/${href}`);
      setPage("landing");
      window.setTimeout(() => {
        document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 0);
    }
  };

  const handleLanguageChange = (nextLanguage) => {
    if (!isSupportedLanguage(nextLanguage)) return;
    setLanguage(nextLanguage);
    localStorage.setItem(STORAGE_KEY, nextLanguage);
  };

  const handleLogoToggle = () => {
    setLogoVariant((currentVariant) => {
      const nextVariant = currentVariant === "sdr" ? "base" : "sdr";
      localStorage.setItem(LOGO_STORAGE_KEY, nextVariant);
      return nextVariant;
    });
  };

  return (
    <>
      <Header
        content={content}
        language={language}
        logoVariant={logoVariant}
        onLanguageChange={handleLanguageChange}
        onNavigate={handleNavigate}
      />
      {(page === "order" || page === "cart") && !catalog.data ? (
        <main className="order-page"><section className="section"><p role="status">{catalog.error ? (language==='uk'?'Не вдалося завантажити товари. Спробуйте ще раз.':'Unable to load products. Please retry.') : (language==='uk'?'Завантажуємо товари…':'Loading products…')}</p>{catalog.error && <button className="btn btn-primary" onClick={catalog.retry}>{language==='uk'?'Повторити':'Retry'}</button>}</section></main>
      ) : page === "manual" ? (
        <ManualPage content={content} language={language} />
      ) : page === "order" ? (
        <OrderPage content={content} onNavigate={handleNavigate} />
      ) : page === "cart" ? (
        <CartPage content={content} search={cartSearch} onNavigate={handleNavigate} />
      ) : page === "service" ? (
        <ServicePage content={content} onNavigate={handleNavigate} />
      ) : page === "service-request" ? (
        <ServiceRequestPage content={content} onNavigate={handleNavigate} />
      ) : page === "payment-and-delivery" ? (
        <PaymentDeliveryPage content={content} />
      ) : page === "news" ? (
        <NewsPage content={content} language={language} onNavigate={handleNavigate} />
      ) : page === "news-post" ? (
        <NewsPostPage content={content} language={language} postId={newsPostId} onNavigate={handleNavigate} />
      ) : (
        <main>
          <Hero content={content} />
          <ProductOverview content={content} onLogoToggle={handleLogoToggle} />
          <SocialReels content={content} />
          <Tools content={content} />
          <FAQ content={content} />
          <FinalCTA content={content} />
        </main>
      )}
    </>
  );
}
