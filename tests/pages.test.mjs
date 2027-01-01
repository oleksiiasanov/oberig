import test, { after, before } from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { loadSite, writePages } from "../scripts/prerender.mjs";
import { newsPosts } from "../src/data/news.js";
const productFaq={uk:{sample:[{question:"Питання",answer:{intro:"Відповідь"}}]},en:{sample:[{question:"Question",answer:{intro:"Answer"}}]}};
const copy=lang=>({name:lang==="uk"?"Зразок":"Example",seoDescription:lang==="uk"?"Опис зразка":"Example description",faq:productFaq[lang].sample.map(x=>[x.question,x.answer.intro])});
const catalog={version:2,items:[{id:"sample",content:{uk:{category:"detector",name:"Зразок"},en:{name:"Example"}},variants:[{priceMinor:12300,page:{uk:copy("uk"),en:copy("en")}}]}]};
import { homeContent } from "../src/data/home.js";
import { localizePath, splitAddress } from "../src/lib/locale.js";

const SITE = "https://www.dvision.com.ua";
const CYRILLIC = /[\u0400-\u04ff]/;
const LANGUAGES = ["uk", "en"];
const NOT_IN_SEARCH = ["/cart", "/questionnaire", "/order"];

const unescape = (text) => text.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
let dir;
let site;
let pages;
const read = (address) => unescape(readFileSync(join(dir, address, "index.html"), "utf8"));
const attribute = (html, pattern) => html.match(pattern)?.[1];

before(async () => {
  dir = mkdtempSync(join(tmpdir(), "site-pages-"));
  copyFileSync("index.html", join(dir, "index.html"));
  site = await loadSite({ catalog, workDir: resolve("node_modules/.cache/dvision-site-test") });
  writePages(site, dir);
  pages = site.sitePages().flatMap(({ path }) => LANGUAGES.map((language) => ({ path, language, address: localizePath(path, language) })));
});
after(() => rmSync(dir, { recursive: true, force: true }));

test("addresses: English under /en, Ukrainian at the root", () => {
  assert.equal(localizePath("/", "en"), "/en");
  assert.equal(localizePath("/#faq", "en"), "/en#faq");
  assert.equal(localizePath("/cart?item=detector", "en"), "/en/cart?item=detector");
  assert.equal(localizePath("/shop", "uk"), "/shop");
  for (const href of ["https://wa.me/1", "#faq", "/app-update", "/files/guide.pdf"]) assert.equal(localizePath(href, "en"), href);
  assert.deepEqual(splitAddress("/en/shop/detector/"), { language: "en", path: "/shop/detector" });
  assert.deepEqual(splitAddress("/EN"), { language: "en", path: "/" });
  assert.deepEqual(splitAddress("/entry"), { language: "uk", path: "/entry" });
});

test("every page has its own title, description and text in its language", () => {
  const titles = new Map();
  const descriptions = new Map();
  for (const { path, language, address } of pages) {
    const html = read(address);
    const title = attribute(html, /<title>([^<]*)<\/title>/);
    const description = attribute(html, /name="description"\s+content="([^\n]*)"\s*\/>/);
    assert.ok(title && description, `${address}: title and description`);
    assert.ok(description.length <= 165 || path.startsWith("/news/"), `${address}: description has ${description.length} characters`);
    assert.ok(!titles.has(title), `${address} and ${titles.get(title)} share the title "${title}"`);
    assert.ok(!descriptions.has(description), `${address} and ${descriptions.get(description)} share a description`);
    titles.set(title, address);
    descriptions.set(description, address);
    assert.match(html, new RegExp(`<html lang="${language}`), address);
    if (language === "en") {
      const visible = html.slice(html.indexOf('<div id="root">')).replace(/<[^>]*>/g, " ");
      assert.ok(!CYRILLIC.test(title + description), `${address}: Ukrainian title or description`);
      assert.ok(!CYRILLIC.test(visible), `${address}: Ukrainian text "${visible.match(/.{0,20}[\u0400-\u04ff].{0,30}/)?.[0]}"`);
    }
    // The survey opens only after an order and the old order page waits for live prices.
    if (!["/questionnaire", "/order"].includes(path)) assert.equal(html.match(/<h1[ >]/g)?.length, 1, `${address}: one main heading`);
  }
});

test("canonical and language links, sitemap", () => {
  const sitemap = readFileSync(join(dir, "sitemap.xml"), "utf8");
  for (const { path, language, address } of pages) {
    const html = read(address);
    const hidden = NOT_IN_SEARCH.includes(path) || newsPosts.some((post) => post.sample && path === `/news/${post.id}`);
    const main = localizePath(path === "/order" ? "/shop" : path, language);
    assert.equal(attribute(html, /rel="canonical" href="([^"]*)"/), SITE + main, address);
    assert.equal(sitemap.includes(`<loc>${SITE}${address}</loc>`), !hidden, `${address}: sitemap`);
    if (hidden) continue;
    assert.ok(html.includes('name="robots" content="index, follow"'), `${address}: robots`);
    assert.ok(html.includes(`hreflang="uk" href="${SITE}${path}"`), `${address}: link to Ukrainian`);
    assert.ok(html.includes(`hreflang="en" href="${SITE}${localizePath(path, "en")}"`), `${address}: link to English`);
  }
  for (const path of ["/cart", "/questionnaire"]) assert.ok(read(path).includes('content="noindex, follow"'), path);
  assert.ok(readFileSync(join(dir, "404.html"), "utf8").includes("noindex"));
});

test("links on a page lead to existing pages in the same language", () => {
  const known = new Set(pages.map(({ address }) => address));
  for (const { language, address } of pages) {
    for (const [, href] of read(address).matchAll(/<a [^>]*href="(\/[^"]*)"/g)) {
      const target = href.split(/[?#]/)[0];
      if (target === "/app-update" || /\.\w+$/.test(target)) continue;
      assert.ok(known.has(target), `${address}: ${href} does not exist`);
      assert.equal(splitAddress(target).language, language, `${address}: ${href} changes the language`);
    }
  }
});

test("every FAQ answer is in the page", () => {
  const texts = (items) => items.flatMap(({ question, answer }) => [question, answer.intro, ...(answer.list || [])]);
  for (const language of LANGUAGES) {
    const home = read(localizePath("/", language));
    for (const text of texts(productFaq[language].sample)) assert.ok(home.includes(text), text);
    for (const [id, items] of Object.entries(productFaq[language])) {
      const html = read(localizePath(`/shop/${id}`, language));
      for (const text of texts(items)) assert.ok(html.includes(text), `${id}: ${text}`);
    }
  }
});

test("Vercel serves the ready-made file of every page", () => {
  const { rewrites } = JSON.parse(readFileSync("vercel.json", "utf8"));
  for (const { address } of pages.filter((page) => page.address !== "/")) {
    const rule = rewrites.find(({ source }) => new RegExp(`^${source.replace(/:\w+/g, "[^/]+")}$`).test(address));
    assert.ok(rule, `${address}: no rewrite`);
    const file = rule.destination.replace(/:\w+/, address.split("/").at(-1));
    assert.ok(existsSync(join(dir, file)), `${address}: ${file} is missing`);
  }
});

test("news articles carry their article data", () => {
  for (const post of newsPosts) {
    for (const language of LANGUAGES) {
      const html = read(localizePath(`/news/${post.id}`, language));
      assert.ok(html.includes('"@type":"NewsArticle"') && html.includes(`"inLanguage":"${language}"`), post.id);
      assert.ok(html.includes(post[language].title), post.id);
    }
  }
});

test("deployment has exact product HTML and a shop fallback for later CRM additions", () => {
  const out = mkdtempSync(join(tmpdir(), "storefront-"));
  try {
    copyFileSync("index.html", join(out,"index.html"));
    writePages(site, out, {exactProducts:true});
    const { rewrites } = JSON.parse(readFileSync("vercel.json","utf8"));
    for (const prefix of ["","/en"]) {
      assert.match(readFileSync(join(out,prefix,"shop/sample"),"utf8"),/Question|Питання/);
      const rule=rewrites.find(x=>x.source===prefix+"/shop/:product");
      assert.equal(rule.destination,prefix+"/shop/index.html");
      assert.ok(existsSync(join(out,rule.destination)));
    }
  } finally { rmSync(out,{recursive:true,force:true}); }
});
