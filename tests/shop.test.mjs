import { storefront } from "../src/lib/storefront.js";
import test from "node:test";
import assert from "node:assert/strict";
import { soldOutLast } from "../src/data/shop.js";

test("sold-out products come last and the others keep their order", () => {
  const items = [{ id: "a", soldOut: true }, { id: "b" }, { id: "c", soldOut: true }, { id: "d" }];
  assert.deepEqual(soldOutLast(items).map(({ id }) => id), ["b", "d", "a", "c"]);
  assert.equal(items[0].id, "a");
});

test("no catalog product is lost by the ordering", () => {
  const items = storefront({items:[{id:"any-new-item",content:{uk:{name:"New"}},variants:[{priceMinor:12345}]}]},"uk");
  assert.equal(items[0].price,123.45);assert.equal(items[0].id,"any-new-item");
  assert.deepEqual(new Set(soldOutLast(items)), new Set(items));
});

test("CRM can hide a sibling and change the remaining product without a client release", () => {
  const variant={slug:"wire-10",cableLengthM:10,priceMinor:20000,page:{uk:{name:"Кабель",faq:[["Довжина?","10 м"]]},images:["abc"]}};
  const data={items:[{id:"wire",content:{uk:{name:"Wire"}},variants:[variant]}]};
  const [item]=storefront(data,"uk");
  assert.equal(item.id,"wire-10");
  assert.equal(item.cartKey,"wire:10");
  assert.equal(item.faq[0].answer.intro,"10 м");
  assert.ok(item.image.endsWith("/catalog/images/abc"));
  variant.priceMinor=40000;
  assert.equal(storefront(data,"uk")[0].price,400);
  data.items=[];
  assert.deepEqual(storefront(data,"uk"),[]);
});
