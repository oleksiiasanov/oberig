// Build step: writes ready-made HTML for every page in Ukrainian and English, so search engines, AI assistants
// and link previews read the full text without running JavaScript. The pages are the real React pages, rendered
// once at build time; the app takes over when it starts. Also writes 404.html and sitemap.xml.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import react from "@vitejs/plugin-react";
import { build } from "vite";

const LANGUAGES = ["uk", "en"];

const escapeHtml = (value) =>
  String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Function replacements: page text may contain "$&", which has a meaning in a replacement string.
function replaceOnce(html, pattern, replacement, what) {
  if (!pattern.test(html)) throw new Error(`prerender: ${what} not found in index.html`);
  return html.replace(pattern, replacement);
}

function setMeta(html, attribute, key, value) {
  const pattern = new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`);
  return replaceOnce(html, pattern, (_, before, after) => before + escapeHtml(value) + after, `<meta ${attribute}="${key}">`);
}

function pageHtml(template, meta, lang, body) {
  let html = replaceOnce(template, /<html lang="[^"]*"/, () => `<html lang="${lang}"`, "<html lang>");
  html = replaceOnce(html, /<title>[^<]*<\/title>/, () => `<title>${escapeHtml(meta.title)}</title>`, "<title>");
  html = replaceOnce(html, /(<link rel="canonical" href=")[^"]*(")/, (_, before, after) => before + meta.url + after, "canonical link");
  const values = [
    ["name", "description", meta.description],
    ["name", "robots", meta.noindex ? "noindex, follow" : "index, follow"],
    ["property", "og:title", meta.title],
    ["property", "og:description", meta.description],
    ["property", "og:type", meta.type],
    ["property", "og:url", meta.url],
    ["property", "og:locale", meta.language === "uk" ? "uk_UA" : "en_US"],
    ["property", "og:image", meta.image],
    ["property", "og:image:secure_url", meta.image],
    ["property", "og:image:alt", meta.imageAlt],
    ["name", "twitter:title", meta.title],
    ["name", "twitter:description", meta.description],
    ["name", "twitter:image", meta.image],
    ["name", "twitter:image:alt", meta.imageAlt],
  ];
  const templateImage = html.match(/property="og:image"\s+content="([^"]*)"/)?.[1];
  for (const [attribute, key, value] of values) html = setMeta(html, attribute, key, value);
  if (meta.image !== templateImage) {
    // The template's type and size describe the default image, not this page's picture.
    html = html.replace(/\s*<meta\s+property="og:image:(?:type|width|height)"\s+content="[^"]*"\s*\/?>/g, "");
  }
  const extra = [
    ...meta.alternates.map(([language, href]) => `<link rel="alternate" hreflang="${language}" href="${href}" />`),
    ...(meta.jsonLd ? [`<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, "\\u003c")}</script>`] : []),
  ];
  if (extra.length) html = html.replace("</head>", () => `  ${extra.join("\n    ")}\n  </head>`);
  return replaceOnce(html, /<div id="root"><\/div>/, () => `<div id="root">${body}</div>`, "empty #root");
}

function sitemapXml(pages, site) {
  const urls = pages.flatMap(({ path, lastmod }) =>
    LANGUAGES.map((language) => ({ meta: site.getPageMeta(path, language), lastmod }))
      .filter(({ meta }) => meta.alternates.length)
      .map(({ meta }) =>
        [
          "  <url>",
          `    <loc>${meta.url}</loc>`,
          ...(lastmod ? [`    <lastmod>${lastmod}</lastmod>`] : []),
          ...meta.alternates.map(([language, href]) => `    <xhtml:link rel="alternate" hreflang="${language}" href="${href}" />`),
          "  </url>",
        ].join("\n"),
      ),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join("\n")}\n</urlset>\n`;
}

/** Bundles the app for Node; `workDir` must be inside the project so that React is found. */
export async function loadSite({ root = process.cwd(), mode = "production", catalog, workDir }) {
  await build({
    root,
    mode,
    configFile: false,
    publicDir: false,
    logLevel: "warn",
    plugins: [react()],
    build: { ssr: "src/entry-server.jsx", outDir: workDir, emptyOutDir: true, rollupOptions: { output: { entryFileNames: "site.mjs" } } },
  });
  try {
    return (await import(pathToFileURL(join(workDir, "site.mjs")).href)).withCatalog(catalog);
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

/** Writes every page to outDir, which must already hold the built index.html. */
export function writePages(site, outDir, { exactProducts = false } = {}) {
  const template = readFileSync(join(outDir, "index.html"), "utf8");
  const pages = site.sitePages();
  let count = 0;
  for (const { path } of pages) {
    for (const language of LANGUAGES) {
      const address = site.localizePath(path, language);
      // Exact files win over the SPA rewrite. Products added after build use the shop shell.
      const file = exactProducts && path.startsWith("/shop/") ? join(outDir, address) : join(outDir, address, "index.html");
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, pageHtml(template, site.getPageMeta(path, language), site.htmlLang(language), site.renderPage(address)));
      count += 1;
    }
  }
  // Unknown addresses: the app starts and shows the closest page, for example the manual overview for a renamed section.
  writeFileSync(join(outDir, "404.html"), setMeta(template, "name", "robots", "noindex, follow").replace(/\s*<link rel="canonical"[^>]*>/, ""));
  writeFileSync(join(outDir, "sitemap.xml"), sitemapXml(pages, site));
  return count;
}

export function prerenderPlugin() {
  let config;
  return {
    name: "dvision-prerender",
    apply: "build",
    configResolved(resolved) {
      config = resolved;
    },
    async closeBundle() {
      let catalog;
      if(process.env.VERCEL_ENV==="production"){
        const response=await fetch("https://api.dvision.com.ua/catalog",{headers:{Origin:"https://www.dvision.com.ua"},redirect:"error",signal:AbortSignal.timeout(15000)});
        if(!response.ok) throw Error("CRM catalog not available");
        catalog=await response.json();
        if(catalog?.version!==2 || !catalog.items?.length || !catalog.items.some(i=>i.variants.some(v=>v.page)))throw Error("Publish the CRM storefront first");
      }else if(process.env.CATALOG_SNAPSHOT){
        catalog=JSON.parse(readFileSync(process.env.CATALOG_SNAPSHOT,"utf8"));
      }
      const site = await loadSite({ catalog, root: config.root, mode: config.mode, workDir: resolve(config.root, "node_modules/.cache/dvision-site") });
      const count = writePages(site, resolve(config.root, config.build.outDir), { exactProducts: process.env.VERCEL === "1" });
      config.logger.info(`prerendered ${count} pages`);
    },
  };
}
