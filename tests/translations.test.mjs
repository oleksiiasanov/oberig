import test from "node:test";
import assert from "node:assert/strict";
import { homeContent } from "../src/data/home.js";
import { shopContent, formatMoney } from "../src/data/shop.js";
import { productContent } from "../src/data/products.js";
import { productFaq } from "../src/data/productFaq.js";
import { checkoutContent } from "../src/data/checkout.js";
import { landingContent } from "../src/data/content.js";

const CYRILLIC = /[\u0400-\u04ff]/;
const isObject = (value) => value && typeof value === "object";

// Lists the texts that are still Ukrainian in English, and the places where the two languages have different parts.
function problems(uk, en, path) {
  if (isObject(uk) && isObject(en)) {
    return [...new Set([...Object.keys(uk), ...Object.keys(en)])].flatMap((key) => problems(uk[key], en[key], `${path}.${key}`));
  }
  if (typeof uk !== typeof en) return [`${path}: missing in one language`];
  return typeof en === "string" && CYRILLIC.test(en) ? [`${path}: ${en}`] : [];
}

for (const [name, content] of Object.entries({ homeContent, shopContent, productContent, productFaq, checkoutContent })) {
  test(`${name}: every text has an English version`, () => {
    assert.deepEqual(problems(content.uk, content.en, name), []);
  });
}

test("older pages have no Ukrainian text in English", () => {
  assert.deepEqual(problems(landingContent.en, landingContent.en, "landingContent"), []);
});

test("prices follow the language", () => {
  assert.equal(formatMoney(27000, "en"), "UAH 27,000");
  assert.match(formatMoney(27000, "uk"), /^27\s000 грн$/);
  assert.equal(formatMoney(27000), formatMoney(27000, "uk"));
});
