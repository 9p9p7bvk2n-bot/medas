import type { Lang } from "@content/types";
import { addDays, daysBetween, isDate, parseTime, type Clock } from "./time.ts";

/** Бронь длится 2 часа. Это же правило записано в базе. */
export const bookingMinutes = 120;
export const maxDaysAhead = 30;
export const maxComment = 300;
export const maxName = 60;
const slotStep = 30;

export type Hours = { open: string; close: string };
export type Field = "date" | "time" | "guests" | "table" | "name" | "phone" | "comment" | "consent";
export type Booking = { date: string; time: number; guests: number; table: number; name: string; phone: string; comment: string; lang: Lang };
export type Refusal = Field | "taken" | "seats" | "past" | "limit" | "expired" | "server";
export type BookResult = { ok: true; token: string } | { ok: false; reason: Refusal };

/** Занятые столы на день: номер стола и начало брони в минутах от полуночи. */
export type Day = Clock & { shown: string; busy: [table: number, start: number][]; ticket: string };

/** Время, на которое можно прийти: последняя бронь заканчивается к закрытию. */
export function daySlots({ open, close }: Hours): number[] {
  const from = parseTime(open);
  const to = parseTime(close) > from ? parseTime(close) : parseTime(close) + 24 * 60;
  const slots: number[] = [];
  for (let m = from; m + bookingMinutes <= to && m < 24 * 60; m += slotStep) slots.push(m);
  return slots;
}

export const isPast = (date: string, time: number, now: Clock) => date < now.date || (date === now.date && time <= now.minutes);

/** Ближайший день, на который ещё можно прийти. */
export function firstDay(hours: Hours, now: Clock): string {
  return daySlots(hours).some((s) => !isPast(now.date, s, now)) ? now.date : addDays(now.date, 1);
}

export function isBookableDay(date: unknown, now: Clock): date is string {
  return isDate(date) && daysBetween(now.date, date) >= 0 && daysBetween(now.date, date) <= maxDaysAhead;
}

export const overlaps = (a: number, b: number) => Math.abs(a - b) < bookingMinutes;

/** «90 123-45-67», «8 (90)…» не угадываем: принимаем узбекский номер или любой номер с «+». */
export function normalizePhone(raw: string): string | null {
  const text = raw.trim().replace(/[\s()\-.]/g, "");
  let phone = text;
  if (/^\d{9}$/.test(text)) phone = `+998${text}`;
  else if (/^998\d{9}$/.test(text)) phone = `+${text}`;
  else if (/^00\d+$/.test(text)) phone = `+${text.slice(2)}`;
  if (phone.startsWith("+998")) return /^\+998\d{9}$/.test(phone) ? phone : null;
  return /^\+[1-9]\d{7,14}$/.test(phone) ? phone : null;
}

const clean = (v: string) => v.normalize("NFC").replace(/[\p{Cc}\p{Cf}]/gu, (c) => (c === "\n" ? "\n" : " ")).trim();
const hasLink = (v: string) => /https?:|www\.|:\/\//i.test(v);

/** Имя, телефон и комментарий. */
export function checkPerson(v: Record<string, unknown>): { ok: true; value: Pick<Booking, "name" | "phone" | "comment"> } | { ok: false; reason: "name" | "phone" | "comment" } {
  const no = (reason: "name" | "phone" | "comment") => ({ ok: false, reason }) as const;
  const name = typeof v.name === "string" ? clean(v.name).replace(/\s+/g, " ") : "";
  const length = [...name].length;
  if (length < 2 || length > maxName || !/\p{L}/u.test(name) || hasLink(name)) return no("name");

  const phone = typeof v.phone === "string" && v.phone.length < 40 ? normalizePhone(v.phone) : null;
  if (!phone) return no("phone");

  const comment = typeof v.comment === "string" ? clean(v.comment) : "";
  if ([...comment].length > maxComment || hasLink(comment)) return no("comment");
  return { ok: true, value: { name, phone, comment } };
}

/** Проверяет всё, что прислал гость. Вызывается и на телефоне, и ещё раз на сервере. */
export function checkBooking(input: unknown, hours: Hours, now: Clock): { ok: true; value: Booking } | { ok: false; reason: Refusal } {
  const no = (reason: Refusal) => ({ ok: false, reason }) as const;
  if (typeof input !== "object" || input === null) return no("server");
  const v = input as Record<string, unknown>;

  if (!isBookableDay(v.date, now)) return no("date");
  if (typeof v.time !== "number" || !daySlots(hours).includes(v.time)) return no("time");
  if (isPast(v.date, v.time, now)) return no("past");
  if (!Number.isInteger(v.guests) || (v.guests as number) < 1 || (v.guests as number) > 12) return no("guests");
  if (!Number.isInteger(v.table) || (v.table as number) < 1 || (v.table as number) > 999) return no("table");

  const person = checkPerson(v);
  if (!person.ok) return person;
  if (v.consent !== true) return no("consent");

  const lang: Lang = v.lang === "uz" || v.lang === "en" ? v.lang : "ru";
  return { ok: true, value: { date: v.date, time: v.time, guests: v.guests as number, table: v.table as number, ...person.value, lang } };
}
