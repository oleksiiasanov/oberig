import test from "node:test";
import assert from "node:assert/strict";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { newsPosts } from "../src/data/news.js";
import { getPostIdFromPath, parseInline, parseVideo } from "../src/lib/newsMeta.js";

// Every text string in a post body: paragraphs, list items and nested list items.
function bodyTexts(body) {
  const fromList = (items) => items.flatMap((item) => (typeof item === "string" ? [item] : [item.text, ...fromList(item.list || [])]));
  return body.flatMap((block) => (typeof block === "string" ? [block] : block.video ? [] : fromList(block.list || [])));
}
import { prerenderNews } from "../scripts/prerender-news.mjs";

test("news posts are valid: unique URL-safe ids, real dates, UA and EN text", () => {
  const ids = new Set();
  for (const post of newsPosts) {
    assert.match(post.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, `id must be lowercase latin kebab-case: ${post.id}`);
    assert.ok(!ids.has(post.id), `duplicate id: ${post.id}`);
    ids.add(post.id);
    assert.equal(getPostIdFromPath(`/news/${post.id}`), post.id);
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/, `${post.id}: date must be YYYY-MM-DD`);
    assert.ok(!Number.isNaN(Date.parse(post.date)), `${post.id}: invalid date ${post.date}`);
    for (const language of ["uk", "en"]) {
      const text = post[language];
      assert.ok(text?.title && text.summary, `${post.id}: ${language} title and summary are required`);
      assert.ok(Array.isArray(text.body) && text.body.length, `${post.id}: ${language} body must be a non-empty list`);
      for (const block of text.body) {
        assert.ok(
          typeof block === "string" || Array.isArray(block.list) || (block.video === true && post.video),
          `${post.id}: body entries are text, { list: [...] } or { video: true } (only when the post has a video)`,
        );
      }
      for (const part of bodyTexts(text.body).flatMap(parseInline)) {
        if (part.href) assert.match(part.href, /^(\/|https:\/\/)/, `${post.id}: link must start with / or https:// (${part.href})`);
        assert.ok(!/\]\(|\[[^\]]*\]\s+\(/.test(part.text), `${post.id}: broken [label](url) link near "${part.text.slice(0, 40)}"`);
      }
    }
    assert.equal(post.link, undefined, `${post.id}: posts have no button link any more`);
    if (post.video) assert.ok(parseVideo(post.video), `${post.id}: video must be a YouTube link or a /file path in public/`);
    for (const file of [post.image, post.video].filter((path) => path?.startsWith("/"))) {
      assert.ok(existsSync(join("public", file)), `${post.id}: ${file} is missing from public/`);
    }
  }
});

test("prerender writes SEO pages for /news and every post, sitemap skips samples", () => {
  const dir = mkdtempSync(join(tmpdir(), "news-prerender-"));
  try {
    copyFileSync("index.html", join(dir, "index.html"));
    copyFileSync("public/sitemap.xml", join(dir, "sitemap.xml"));
    prerenderNews(dir);

    const list = readFileSync(join(dir, "news", "index.html"), "utf8");
    assert.match(list, /<link rel="canonical" href="https:\/\/www\.dvision\.com\.ua\/news" \/>/);

    const sitemap = readFileSync(join(dir, "sitemap.xml"), "utf8");
    for (const post of newsPosts) {
      const html = readFileSync(join(dir, "news", post.id, "index.html"), "utf8");
      assert.ok(html.includes(`<title>${post.uk.title} | D·Vision SDR</title>`.replace(/&/g, "&amp;")), post.id);
      assert.ok(html.includes(`href="https://www.dvision.com.ua/news/${post.id}"`), `${post.id}: canonical`);
      assert.ok(html.includes('"@type":"NewsArticle"'), `${post.id}: JSON-LD`);
      assert.ok(html.includes("<h1>"), `${post.id}: article HTML`);
      if (post.video) assert.ok(html.includes('class="news-post-video'), `${post.id}: video in HTML`);
      assert.ok(list.includes(`href="/news/${post.id}"`), `${post.id}: linked from /news`);
      const robots = post.sample ? "noindex, follow" : "index, follow";
      assert.ok(html.includes(`name="robots" content="${robots}"`), `${post.id}: robots`);
      assert.equal(sitemap.includes(`/news/${post.id}<`), !post.sample, `${post.id}: sitemap`);
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
