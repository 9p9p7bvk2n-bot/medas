import assert from "node:assert/strict";
import { test } from "node:test";
import { checkBooking, daySlots, firstDay, isPast, normalizePhone, overlaps } from "./booking.ts";
import { checkTicket, clientIp, fingerprint, hashToken, isToken, issueTicket, network, newToken } from "./ticket.ts";
import { numericDate, panelDate } from "../i18n/format.ts";
import { addDays, formatTime, isDate, tashkentClock, toInstant, weekday } from "./time.ts";

const hours = { open: "12:00", close: "23:00" };
const now = { date: "2027-01-31", minutes: 18 * 60 + 10 };
const good = { date: "2027-01-31", time: 19 * 60, guests: 2, table: 1, name: "Азиз", phone: "90 123-45-67", comment: "", consent: true, lang: "uz" };
const reason = (change: object) => {
  const r = checkBooking({ ...good, ...change }, hours, now);
  return r.ok ? "ok" : r.reason;
};

test("время Ташкента", () => {
  assert.deepEqual(tashkentClock(Date.parse("2027-01-31T19:30:00Z")), { date: "2027-02-01", minutes: 30 });
  assert.equal(toInstant("2027-02-01", 19 * 60).toISOString(), "2027-02-01T14:00:00.000Z");
  assert.equal(addDays("2027-02-28", 1), "2027-03-01");
  assert.equal(weekday("2027-01-31"), 0);
  assert.equal(formatTime(25 * 60), "01:00");
  for (const bad of ["2027-02-30", "2027-2-1", "вчера", null, 5]) assert.equal(isDate(bad), false);
});

test("дата в панели", () => {
  assert.equal(numericDate("2027-01-19"), "19.01.2027");
  assert.equal(panelDate("2027-01-19"), "Вт, 19.01.2027");
});

test("последняя бронь заканчивается к закрытию", () => {
  const slots = daySlots(hours).map(formatTime);
  assert.deepEqual([slots[0], slots.at(-1), slots.length], ["12:00", "21:00", 19]);
  assert.equal(formatTime(daySlots({ open: "18:00", close: "02:00" }).at(-1)!), "23:30");
});

test("прошедшее время и даты выбрать нельзя", () => {
  assert.equal(reason({}), "ok");
  assert.equal(reason({ time: 18 * 60 }), "past");
  assert.equal(isPast("2027-01-31", now.minutes, now), true);
  assert.equal(reason({ date: "2027-01-30" }), "date");
  assert.equal(reason({ date: "2027-03-02" }), "ok");
  assert.equal(reason({ date: "2027-03-03" }), "date");
  assert.equal(reason({ time: 19 * 60 + 7 }), "time");
  assert.equal(reason({ time: 22 * 60 }), "time");
  assert.equal(firstDay(hours, now), "2027-01-31");
  assert.equal(firstDay(hours, { ...now, minutes: 21 * 60 }), "2027-02-01");
});

test("брони по два часа пересекаются правильно", () => {
  assert.equal(overlaps(720, 720), true);
  assert.equal(overlaps(720, 810), true);
  assert.equal(overlaps(720, 840), false);
});

test("телефон", () => {
  for (const p of ["90 123-45-67", "+998 (90) 123 45 67", "998901234567", "00998901234567"]) assert.equal(normalizePhone(p), "+998901234567");
  assert.equal(normalizePhone("+44 20 7946 0958"), "+442079460958");
  for (const p of ["", "12345", "+99890123", "+9989012345678", "телефон", "+0123456789", "90123456а"]) assert.equal(normalizePhone(p), null);
});

test("плохие данные отклоняются", () => {
  for (const guests of [0, -1, 13, 1.5, "2", null, NaN]) assert.equal(reason({ guests }), "guests");
  for (const table of [0, "1", 1.2, null]) assert.equal(reason({ table }), "table");
  for (const name of ["", "A", "123", "x".repeat(61), "купи http://x.y", 7]) assert.equal(reason({ name }), "name");
  assert.equal(reason({ comment: "я".repeat(301) }), "comment");
  assert.equal(reason({ comment: "www.spam.example" }), "comment");
  assert.equal(reason({ consent: "true" }), "consent");
  for (const junk of [null, 5, "x", []]) assert.equal(checkBooking(junk, hours, now).ok, false);
  const r = checkBooking({ ...good, name: "  Оʻгʻил\u0000   Бек ", comment: "у окна\nтихо" }, hours, now);
  assert.ok(r.ok && r.value.name === "Оʻгʻил Бек" && r.value.comment === "у окна\nтихо" && r.value.phone === "+998901234567");
});

test("пропуск формы нельзя подделать, отправить сразу или через день", () => {
  const t = 1_800_000_000_000;
  const ticket = issueTicket("ключ", t);
  assert.equal(checkTicket(ticket, "ключ", t + 10_000), "ok");
  assert.equal(checkTicket(ticket, "ключ", t + 1_000), "early");
  assert.equal(checkTicket(ticket, "ключ", t + 24 * 3_600_000), "expired");
  assert.equal(checkTicket(ticket, "другой", t + 10_000), "bad");
  for (const bad of [null, "", "a.b", ticket + "0", ticket.replace(/^./, "z")]) assert.equal(checkTicket(bad, "ключ", t + 10_000), "bad");
});

test("поддельный адрес не обходит ограничение попыток", () => {
  assert.equal(clientIp("10.0.0.7"), "10.0.0.7");
  assert.equal(clientIp("1.2.3.4, 10.0.0.7"), "10.0.0.7");
  for (const empty of [null, "", "1.2.3.4, "]) assert.equal(clientIp(empty), "unknown");
});

test("отпечатки", () => {
  assert.equal(network("::ffff:10.0.0.7"), "10.0.0.7");
  assert.equal(network("2001:db8:0:1:aaaa::1"), network("2001:0db8:0000:0001:bbbb:1:2:3"));
  assert.notEqual(fingerprint("k", "10.0.0.7"), fingerprint("k", "10.0.0.8"));
  const token = newToken();
  assert.ok(isToken(token) && /^[0-9a-f]{64}$/.test(hashToken(token)) && !isToken("../../etc"));
});
