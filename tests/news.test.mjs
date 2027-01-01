import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { newsPosts } from "../src/data/news.js";
import { getPostIdFromPath, parseInline, parseVideo } from "../src/lib/newsMeta.js";

// Every text string in a post body: paragraphs, list items and nested list items.
function bodyTexts(body) {
  const fromList = (items) => items.flatMap((item) => (typeof item === "string" ? [item] : [item.text, ...fromList(item.list || [])]));
  return body.flatMap((block) => (typeof block === "string" ? [block] : block.video ? [] : fromList(block.list || [])));
}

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
