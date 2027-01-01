import assert from "node:assert/strict";
import { test } from "node:test";
import { floors, places, planWidth, seats, tables } from "../../content/tables.ts";
import { footprint, layout, touchArea } from "./hall.ts";

type Box = { left: number; right: number; top: number; bottom: number };
const ids = Object.keys(places).map(Number);
const apart = (a: Box, b: Box) => a.right < b.left || b.right < a.left || a.bottom < b.top || b.bottom < a.top;

test("у каждого стола есть место на схеме и число мест от 1 до 12", () => {
  assert.deepEqual(ids.sort((a, b) => a - b), Object.keys(seats).map(Number));
  for (const t of tables) assert.ok(Number.isInteger(t.seats) && t.seats >= 1 && t.seats <= 12, `стол ${t.id}: мест ${t.seats}`);
});

test("мест нарисовано столько же, сколько за столом", () => {
  for (const form of ["round", "long", "sofa"] as const)
    for (const vip of [false, true])
      for (const turn of [0, 90])
        for (let n = 1; n <= 12; n++) assert.equal(new Set(layout(n, form, { vip, turn }).seats.map((s) => `${s.x};${s.y}`)).size, n, `${form}, мест ${n}`);
});

test("стулья у всех столов одного размера, а стол на 6 заметно больше стола на 2", () => {
  for (const t of tables) assert.equal(layout(t.seats, places[t.id].form, { vip: t.floor === 2, turn: places[t.id].turn }).scale, 1, `стол ${t.id}`);
  const area = (n: number) => layout(n, "long").w * layout(n, "long").h;
  assert.ok(area(6) > area(2) * 2);
});

test("столы помещаются на этаж и не налезают друг на друга при любом числе мест", () => {
  for (let n = 0; n <= 12; n++) {
    for (const floor of floors) {
      // n = 0 — число мест из файла, дальше всё, что можно поставить в панели.
      const boxes = ids.filter((id) => places[id].floor === floor.id).map((id) => ({ id, ...footprint(places[id], n || seats[id]) }));
      for (const [i, a] of boxes.entries()) {
        const [x, y, w, h] = places[a.id].room ?? [0, 0, planWidth, floor.height];
        assert.ok(a.left >= x + 8 && a.right <= x + w - 8 && a.top >= y + 8 && a.bottom <= y + h - 8, `стол ${a.id} выходит за стену, мест ${n}`);
        for (const b of boxes.slice(i + 1)) assert.ok(apart(a, b), `столы ${a.id} и ${b.id} налезают друг на друга, мест ${n}`);
      }
    }
  }
});

test("пальцем нельзя попасть в два стола сразу", () => {
  const areas = ids.map((id) => ({ id, floor: places[id].floor, a: touchArea(places[id]) })).map(({ id, floor, a }) => ({ id, floor, left: a.x, right: a.x + a.w, top: a.y, bottom: a.y + a.h }));
  for (const [i, a] of areas.entries()) {
    assert.ok(a.right - a.left >= 64 && a.bottom - a.top >= 64, `стол ${a.id}: мало места для пальца`);
    for (const b of areas.slice(i + 1)) assert.ok(a.floor !== b.floor || apart(a, b), `столы ${a.id} и ${b.id}`);
  }
});
