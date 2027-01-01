/** Время ресторана. Ташкент круглый год живёт по UTC+5. */
const offsetMinutes = 5 * 60;
const day = 24 * 60;

/** Дата «2027-01-31» и минуты от полуночи по ташкентскому времени. */
export type Clock = { date: string; minutes: number };

export function tashkentClock(at: number): Clock {
  const local = new Date(at + offsetMinutes * 60_000);
  return { date: local.toISOString().slice(0, 10), minutes: local.getUTCHours() * 60 + local.getUTCMinutes() };
}

export function isDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
}

export function addDays(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * day * 60_000).toISOString().slice(0, 10);
}

/** Сколько дней от одной даты до другой. */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / (day * 60_000));
}

/** 0 — воскресенье. */
export function weekday(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

export function toInstant(date: string, minutes: number): Date {
  return new Date(Date.parse(`${date}T00:00:00Z`) + (minutes - offsetMinutes) * 60_000);
}

/** «19:30» → 1170 */
export function parseTime(value: string): number {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

/** 1170 → «19:30». После полуночи счёт начинается заново. */
export function formatTime(minutes: number): string {
  const m = minutes % day;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
