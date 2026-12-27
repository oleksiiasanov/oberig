import test from "node:test";
import assert from "node:assert/strict";
import { shopContent, soldOutLast } from "../src/data/shop.js";

test("sold-out products come last and the others keep their order", () => {
  const items = [{ id: "a", soldOut: true }, { id: "b" }, { id: "c", soldOut: true }, { id: "d" }];
  assert.deepEqual(soldOutLast(items).map(({ id }) => id), ["b", "d", "a", "c"]);
  assert.equal(items[0].id, "a");
});

test("no catalog product is lost by the ordering", () => {
  const { items } = shopContent.uk;
  assert.deepEqual(new Set(soldOutLast(items)), new Set(items));
});
