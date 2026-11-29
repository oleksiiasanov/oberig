// Build step: writes static, SEO-ready HTML for /news and every /news/<id> so search engines can index
// news without running JavaScript. Each file is the built index.html with page-specific <head> tags,
// NewsArticle JSON-LD and the post's text inside #root (React replaces it when the app starts).
// Also appends the post URLs to dist/sitemap.xml. Runs as a Vite plugin (see vite.config.js).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { landingContent } from "../src/data/content.js";
import {
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  getSortedPosts,
  hasInlineVideo,
  isExternalHref,
  newsPostPath,
  parseInline,
  postJsonLd,
  postMeta,
} from "../src/lib/newsMeta.js";

// Prerendered HTML is Ukrainian, matching <html lang="uk"> and the site's default language.
const LANGUAGE = "uk";
const LOCALE = "uk-UA";

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const formatDate = (date) =>
  new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${date}T00:00:00`));

function setMeta(html, attr, key, value) {
  const pattern = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`);
  if (!pattern.test(html)) throw new Error(`prerender-news: <meta ${attr}="${key}"> not found in index.html`);
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

function removeMeta(html, attr, key) {
  return html.replace(new RegExp(`\\s*<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`), "");
}

function renderPage(template, { title, description, url, image, imageAlt, type, noindex, jsonLd, body }) {
  let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`);
  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "name", "robots", noindex ? "noindex, follow" : "index, follow");
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "property", "og:type", type);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);
  if (image) {
    html = setMeta(html, "property", "og:image", image);
    html = setMeta(html, "property", "og:image:secure_url", image);
    html = setMeta(html, "property", "og:image:alt", imageAlt);
    html = setMeta(html, "name", "twitter:image", image);
    html = setMeta(html, "name", "twitter:image:alt", imageAlt);
    // The template's type/size describe the default OG image, not the post's picture.
    for (const key of ["og:image:type", "og:image:width", "og:image:height"]) html = removeMeta(html, "property", key);
  }
  if (jsonLd) {
    const json = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
    html = html.replace("</head>", `  <script type="application/ld+json">${json}</script>\n  </head>`);
  }
  return html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

function postCard(post) {
  return `<li><a class="news-roadmap-card" href="${newsPostPath(post.id)}"><div class="news-meta"><time datetime="${post.date}">${formatDate(post.date)}</time></div><h3>${escapeHtml(post.title)}</h3><p>${escapeHtml(post.summary)}</p></a></li>`;
}

function inlineHtml(text) {
  return parseInline(text)
    .map((part) => {
      if (!part.href) return escapeHtml(part.text);
      const external = isExternalHref(part.href) ? ' target="_blank" rel="noreferrer"' : "";
      return `<a href="${escapeHtml(part.href)}"${external}>${escapeHtml(part.text)}</a>`;
    })
    .join("");
}

function listHtml(items) {
  return `<ul>${items
    .map((item) => `<li>${inlineHtml(typeof item === "string" ? item : item.text)}${item.list ? listHtml(item.list) : ""}</li>`)
    .join("")}</ul>`;
}

function bodyBlockHtml(block, post) {
  if (typeof block === "string") return `<p>${inlineHtml(block)}</p>`;
  if (block.video) return post.video ? videoHtml(post) : "";
  return listHtml(block.list);
}

function videoHtml(post) {
  const { video } = post;
  const shape = video.type === "file" ? " is-file" : video.vertical ? " is-vertical" : "";
  const className = `news-post-video${shape}`;
  const media =
    video.type === "youtube"
      ? `<iframe src="${video.embedUrl}?rel=0&amp;modestbranding=1&amp;playsinline=1" title="${escapeHtml(post.title)}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
      : `<video src="${escapeHtml(video.src)}#t=0.1" controls playsinline preload="metadata"></video>`;
  return `<div class="${className}">${media}</div>`;
}

function breadcrumbs(post) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: SITE_NAME, item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: landingContent[LANGUAGE].news.title, item: absoluteUrl("/news") },
      { "@type": "ListItem", position: 3, name: post.title, item: absoluteUrl(newsPostPath(post.id)) },
    ],
  };
}

function writePage(outDir, path, html) {
  const dir = join(outDir, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

export function prerenderNews(outDir) {
  const template = readFileSync(join(outDir, "index.html"), "utf8");
  const news = landingContent[LANGUAGE].news;
  const posts = getSortedPosts(LANGUAGE);

  writePage(
    outDir,
    "news",
    renderPage(template, {
      title: `${news.title} | ${SITE_NAME}`,
      description: news.metaDescription,
      url: absoluteUrl("/news"),
      type: "website",
      body: `<main class="service-page news-page"><section class="section service-hero"><h1>${escapeHtml(news.title)}</h1></section><section class="section news-roadmap"><h2>${escapeHtml(news.roadmapTitle)}</h2><ul class="news-more-list">${posts.map(postCard).join("")}</ul></section></main>`,
    }),
  );

  for (const post of posts) {
    const meta = postMeta(post);
    const others = posts.filter((item) => item.id !== post.id).slice(0, 3);
    const body = [
      `<main class="service-page news-page"><article class="section news-post">`,
      `<a class="news-back" href="/news">${escapeHtml(news.backToNews)}</a>`,
      `<div class="news-meta"><time datetime="${post.date}">${formatDate(post.date)}</time></div>`,
      `<h1>${escapeHtml(post.title)}</h1>`,
      `<p class="news-post-lead">${escapeHtml(post.summary)}</p>`,
      post.image ? `<img class="news-post-image" src="${escapeHtml(post.image)}" alt="${escapeHtml(post.title)}" />` : "",
      `<div class="news-post-body">${post.body.map((block) => bodyBlockHtml(block, post)).join("")}</div>`,
      post.video && !hasInlineVideo(post.body) ? videoHtml(post) : "",
      `</article>`,
      others.length
        ? `<section class="section news-more"><h2>${escapeHtml(news.moreNews)}</h2><ul class="news-more-list">${others.map(postCard).join("")}</ul></section>`
        : "",
      `</main>`,
    ].join("");

    writePage(
      outDir,
      join("news", post.id),
      renderPage(template, {
        ...meta,
        imageAlt: post.title,
        type: "article",
        jsonLd: [postJsonLd(post), breadcrumbs(post)],
        body,
      }),
    );
  }

  const sitemapPath = join(outDir, "sitemap.xml");
  if (existsSync(sitemapPath)) {
    const entries = posts
      .filter((post) => !post.sample)
      .map(
        (post) =>
          `  <url>\n    <loc>${absoluteUrl(newsPostPath(post.id))}</loc>\n    <lastmod>${post.updated || post.date}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>\n`,
      )
      .join("");
    const sitemap = readFileSync(sitemapPath, "utf8");
    writeFileSync(sitemapPath, sitemap.replace("</urlset>", `${entries}</urlset>`));
  }

  return posts.length;
}

export function newsPrerenderPlugin() {
  let outDir;
  return {
    name: "dvision-news-prerender",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const count = prerenderNews(outDir);
      this.info?.(`prerendered /news and ${count} news posts`);
    },
  };
}
