import type { Table } from "@content/tables";
import { bookingMinutes, checkPerson, daySlots, type Booking, type Hours } from "./booking.ts";
import { daysBetween, isDate, type Clock } from "./time.ts";

/** Всё, что панель показывает и проверяет и в браузере, и на сервере. */
export type Role = "owner" | "admin";
export type Staff = { id: number; login: string; role: Role };

export const statuses = ["new", "confirmed", "arrived", "cancelled", "no_show"] as const;
export type Status = (typeof statuses)[number];
export const isStatus = (v: unknown): v is Status => (statuses as readonly unknown[]).includes(v);

/** Брони, которые занимают стол. То же правило записано в базе. */
export const holding: readonly Status[] = ["new", "confirmed", "arrived"];

/** На что можно сменить статус. Ошибочное нажатие можно вернуть. */
export const nextStatuses: Record<Status, readonly Status[]> = {
  new: ["confirmed", "arrived", "no_show", "cancelled"],
  confirmed: ["arrived", "no_show", "cancelled"],
  arrived: ["confirmed"],
  cancelled: ["confirmed"],
  no_show: ["confirmed"],
};

export type AdminBooking = {
  id: string;
  table: number;
  date: string;
  start: number;
  guests: number;
  name: string;
  phone: string;
  comment: string;
  status: Status;
  source: "site" | "staff";
  cancelledBy: "guest" | "staff" | null;
  seen: boolean;
  /** Когда бронь оформили, по ташкентскому времени. */
  created: Clock;
};
export type AdminTable = Table & { closed: boolean };
export type AdminDay = Clock & { shown: string; bookings: AdminBooking[]; fresh: AdminBooking[]; tables: AdminTable[] };

export const retention = { standard: 90, min: 7, max: 730 };
export const isRetention = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= retention.min && (v as number) <= retention.max;

/** На сколько дней вперёд сотрудник может записать гостя. */
export const staffDaysAhead = 90;

export type StaffRefusal = "date" | "time" | "guests" | "table" | "name" | "phone" | "comment" | "past" | "taken" | "seats" | "closed";

/** Время, на которое сотрудник может записать гостя. Начатые два часа тоже подходят: гость мог прийти без брони. */
export function staffSlots(date: string, hours: Hours, now: Clock): number[] {
  return daySlots(hours).filter((at) => date > now.date || (date === now.date && at + bookingMinutes > now.minutes));
}

/** Проверяет бронь, которую записывает сотрудник. */
export function checkStaffBooking(input: unknown, hours: Hours, now: Clock): { ok: true; value: Omit<Booking, "lang"> } | { ok: false; reason: StaffRefusal } {
  const no = (reason: StaffRefusal) => ({ ok: false, reason }) as const;
  const v = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  if (!isDate(v.date) || daysBetween(now.date, v.date) < 0 || daysBetween(now.date, v.date) > staffDaysAhead) return no("date");
  if (typeof v.time !== "number" || !daySlots(hours).includes(v.time)) return no("time");
  if (!staffSlots(v.date, hours, now).includes(v.time)) return no("past");
  if (!Number.isInteger(v.guests) || (v.guests as number) < 1 || (v.guests as number) > 12) return no("guests");
  if (!Number.isInteger(v.table) || (v.table as number) < 1 || (v.table as number) > 999) return no("table");
  const person = checkPerson(v);
  if (!person.ok) return person;
  return { ok: true, value: { date: v.date, time: v.time, guests: v.guests as number, table: v.table as number, ...person.value } };
}

export type TableState = "free" | "occupied" | "soon" | "closed";

/** Что со столом в выбранную минуту. «soon» — сейчас свободен, но меньше чем через два часа придут гости. */
export function tableStateAt(table: AdminTable, bookings: readonly AdminBooking[], at: number): TableState {
  if (table.closed) return "closed";
  const own = bookings.filter((b) => b.table === table.id && holding.includes(b.status));
  if (own.some((b) => b.start <= at && at < b.start + bookingMinutes)) return "occupied";
  return own.some((b) => b.start > at && b.start < at + bookingMinutes) ? "soon" : "free";
}
