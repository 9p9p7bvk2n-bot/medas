import assert from "node:assert/strict";
import { test } from "node:test";
import { floors, planWidth, seats, tables } from "../../content/tables.ts";
import { chairs, footprint } from "./hall.ts";

test("у каждого стола есть место на схеме и число мест от 1 до 12", () => {
  assert.deepEqual(tables.map((t) => t.id).sort((a, b) => a - b), Object.keys(seats).map(Number));
  for (const t of tables) assert.ok(Number.isInteger(t.seats) && t.seats >= 1 && t.seats <= 12, `стол ${t.id}: мест ${t.seats}`);
});

test("стульев нарисовано столько же, сколько мест", () => {
  for (let n = 1; n <= 12; n++) assert.equal(new Set(chairs({ seats: n, x: 100, y: 100 }).map((c) => `${c.x};${c.y}`)).size, n);
});

function checkPlan(list: typeof tables) {
  for (const floor of floors) {
    const boxes = list.filter((t) => t.floor === floor.id).map((t) => ({ id: t.id, ...footprint(t) }));
    for (const [i, a] of boxes.entries()) {
      assert.ok(a.left >= 8 && a.right <= planWidth - 8 && a.top >= 8 && a.bottom <= floor.height - 8, `стол ${a.id} выходит за край схемы`);
      for (const b of boxes.slice(i + 1)) {
        const apart = a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top;
        assert.ok(apart, `столы ${a.id} и ${b.id} налезают друг на друга`);
      }
    }
  }
}

test("столы помещаются на этаж и не налезают друг на друга", () => checkPlan(tables));

test("схема цела при любом числе мест, которое можно поставить в панели", () => {
  for (let n = 1; n <= 12; n++) checkPlan(tables.map((t) => ({ ...t, seats: n })));
});
