// Which page an address shows, and what search engines, browser tabs and shared links read about it.
// Used by the app and by the build, which writes ready-made HTML for every page (scripts/prerender.mjs).
import { landingContent } from "../data/content.js";
import { seo } from "../data/seo.js";
import { getProductIdFromPath, productHref } from "../data/shop.js";
import { localizePath } from "./locale.js";
import { findManualSection, manualSections, sectionHref, sectionSummary, sectionTitle } from "./manualSections.js";
import { DEFAULT_IMAGE, SITE_NAME, absoluteUrl, getPostIdFromPath, getSortedPosts, newsPostPath, postBreadcrumbs, postJsonLd } from "./newsMeta.js";

const PAGES = {
  "/": "landing",
  "/shop": "shop",
  "/order": "order",
  "/cart": "cart",
  "/questionnaire": "questionnaire",
  "/service": "service",
  "/service-request": "service-request",
  "/payment-and-delivery": "payment-and-delivery",
  "/news": "news",
  "/manual": "manual",
};
// Steps of an order, and the old order page that the catalog replaced.
const PRIVATE_PAGES = ["cart", "questionnaire"];
const REPLACED_PAGES = { order: "/shop" };

/** Paths here have no language in them. Unknown addresses show the closest page and are kept out of search. */
export function matchPage(path) {
  if (PAGES[path]) return { page: PAGES[path] };
  const productId = getProductIdFromPath(path);
  if (productId) return { page: "product", productId };
  const postId = getPostIdFromPath(path);
  if (postId) return { page: "news-post", postId };
  if (path.startsWith("/manual/")) {
    const section = findManualSection(path);
    return { page: "manual", section, unknown: !section };
  }
  if (path.startsWith("/shop/")) return { page: "shop", unknown: true };
  return { page: "landing", unknown: true };
}

const fullTitle = (title) => (title.includes("D·Vision") ? title : `${title} | ${SITE_NAME}`);

export function getPageMeta(path, language, items=[]) {
  const { page, productId, postId, section, unknown } = matchPage(path);
  const texts = seo[language];
  const base = {
    language,
    path: REPLACED_PAGES[page] || path,
    image: absoluteUrl(DEFAULT_IMAGE),
    imageAlt: texts.landing.title,
    type: "website",
    noindex: Boolean(unknown) || PRIVATE_PAGES.includes(page),
  };
  const finish = (meta) => {
    const all = { ...base, ...meta };
    return {
      ...all,
      title: fullTitle(all.title),
      url: absoluteUrl(localizePath(all.path, language)),
      // Tells search engines that these two addresses are the same page in two languages.
      alternates:
        all.noindex || REPLACED_PAGES[page]
          ? []
          : [
              ["uk", absoluteUrl(all.path)],
              ["en", absoluteUrl(localizePath(all.path, "en"))],
              ["x-default", absoluteUrl(all.path)],
            ],
    };
  };

  if (page === "product") {
    const item=items.find(x=>x.id===productId);
    return finish(item?{title:item.seoTitle,description:item.seoDescription,image:absoluteUrl(item.image)}:{...texts.shop,noindex:true});
  }
  if (page === "news-post") {
    const post = getSortedPosts(language).find((item) => item.id === postId);
    if (!post) return finish({ title: landingContent[language].news.notFoundTitle, description: texts.news.description, noindex: true });
    return finish({
      title: post.title,
      description: post.summary,
      image: absoluteUrl(post.image || DEFAULT_IMAGE),
      imageAlt: post.title,
      type: "article",
      noindex: Boolean(post.sample),
      jsonLd: [postJsonLd(post, language), postBreadcrumbs(post, language, landingContent[language].news.title)],
    });
  }
  if (section) {
    return finish({
      title: `${sectionTitle(section, language)} – ${landingContent[language].manual.navLabel}`,
      description: texts.manualSections[section.slug] || sectionSummary(section, language) || texts.manual.description,
    });
  }
  return finish(texts[page]);
}

/** Every page of the site, without the language: the build writes each of them in Ukrainian and English. */
export function sitePages(items=[]) {
  return [
    ...Object.keys(PAGES).map((path) => ({ path })),
    ...items.map((item) => ({ path: productHref(item.id) })),
    ...manualSections.map((section) => ({ path: sectionHref(section) })),
    ...getSortedPosts("uk").map((post) => ({ path: newsPostPath(post.id), lastmod: post.updated || post.date })),
  ];
}
