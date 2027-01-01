import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { checkStaffBooking, isRetention, nextStatuses, staffSlots, statuses, tableStateAt, type AdminBooking, type Status } from "./admin.ts";

const hours = { open: "12:00", close: "23:00" };
const now = { date: "2027-01-31", minutes: 18 * 60 + 10 };
const good = { date: "2027-01-31", time: 19 * 60, guests: 2, table: 1, name: "Азиз", phone: "90 123-45-67", comment: "" };
const reason = (change: object) => {
  const r = checkStaffBooking({ ...good, ...change }, hours, now);
  return r.ok ? "ok" : r.reason;
};

test("сотрудник может записать гостя и на уже начатое время, но не на закончившееся", () => {
  assert.equal(staffSlots("2027-01-31", hours, now)[0], 16 * 60 + 30);
  assert.equal(staffSlots("2027-02-01", hours, now)[0], 12 * 60);
  assert.deepEqual(staffSlots("2027-01-30", hours, now), []);
  assert.equal(reason({}), "ok");
  assert.equal(reason({ time: 17 * 60 }), "ok");
  assert.equal(reason({ time: 16 * 60 }), "past");
  assert.equal(reason({ date: "2027-05-01" }), "ok");
  assert.equal(reason({ date: "2027-05-02" }), "date");
  assert.equal(reason({ date: "2027-01-30" }), "date");
  assert.equal(reason({ time: 19 * 60 + 5 }), "time");
  assert.equal(reason({ guests: 13 }), "guests");
  assert.equal(reason({ table: "1" }), "table");
  assert.equal(reason({ phone: "123" }), "phone");
  for (const junk of [null, 5, "x", []]) assert.equal(checkStaffBooking(junk, hours, now).ok, false);
});

test("состояние стола на схеме", () => {
  const table = { id: 1, floor: 1 as const, seats: 4, x: 0, y: 0, closed: false };
  const booking = (status: Status) => [{ table: 1, start: 19 * 60, status } as AdminBooking];
  const at = (time: number, status: Status = "confirmed") => tableStateAt(table, booking(status), time);
  assert.deepEqual([17 * 60, 17 * 60 + 1, 19 * 60, 20 * 60 + 59, 21 * 60].map((t) => at(t)), ["free", "soon", "occupied", "occupied", "free"]);
  assert.equal(at(19 * 60, "arrived"), "occupied");
  assert.equal(at(19 * 60, "cancelled"), "free");
  assert.equal(at(19 * 60, "no_show"), "free");
  assert.equal(tableStateAt({ ...table, closed: true }, [], 0), "closed");
});

test("любую отметку можно исправить, а вернуть бронь в новые нельзя", () => {
  for (const s of statuses) assert.ok(nextStatuses[s].length > 0 && !nextStatuses[s].includes("new"));
});

test("срок хранения", () => {
  for (const days of [7, 90, 730]) assert.equal(isRetention(days), true);
  for (const days of [6, 731, 30.5, "90", null, NaN]) assert.equal(isRetention(days), false);
});

test("каждое действие панели начинается с проверки прав", () => {
  const code = readFileSync(new URL("./server/admin.ts", import.meta.url), "utf8");
  const actions = code.split("export async function ").slice(1);
  assert.ok(actions.length >= 7);
  for (const action of actions) {
    const name = action.slice(0, action.indexOf("("));
    if (name === "signIn" || name === "signOut") continue;
    assert.match(action, /try \{\s+if \(!\(await allowed\((?:"owner")?\)\)\) return \{ ok: false, reason: "session" \};/, name);
  }
});
