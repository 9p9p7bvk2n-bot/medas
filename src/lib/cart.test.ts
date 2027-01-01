import assert from "node:assert/strict";
import { test } from "node:test";
import { maxPerDish, parseCart, summarize, withQuantity } from "./cart.ts";

const prices = { plov: 95000, tea: 22000 };

test("считает порции и сумму", () => {
  assert.deepEqual(summarize({ plov: 2, tea: 1 }, prices), { count: 3, total: 212000 });
  assert.deepEqual(summarize({}, prices), { count: 0, total: 0 });
});

test("не считает блюда, которых нет в меню", () => {
  assert.deepEqual(summarize({ plov: 1, old: 5, toString: 3 }, prices), { count: 1, total: 95000 });
});

test("отбрасывает испорченную или подделанную корзину", () => {
  for (const raw of [null, "", "{", "[]", "5", "null", '"x"']) assert.deepEqual(parseCart(raw), {});
  assert.deepEqual(parseCart('{"plov":-1,"tea":1.5,"a":"2","b":null,"c":0,"ok":3}'), { ok: 3 });
  assert.deepEqual(parseCart('{"plov":9999}'), { plov: maxPerDish });
});

test("меняет количество и сохраняет порядок", () => {
  const cart = withQuantity(withQuantity({}, "plov", 1), "tea", 1);
  assert.deepEqual(Object.entries(withQuantity(cart, "plov", 3)), [["plov", 3], ["tea", 1]]);
  assert.deepEqual(withQuantity(cart, "plov", 0), { tea: 1 });
  assert.deepEqual(withQuantity(cart, "tea", 999), { plov: 1, tea: maxPerDish });
});
